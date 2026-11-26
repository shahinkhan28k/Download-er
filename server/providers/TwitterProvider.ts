import crypto from 'crypto';
import { envConfig, runtimeAdminSettings } from '../config/env.ts';
import { isAllowedMediaMimeType, validateSafeRemoteUrl } from '../security/ssrfGuard.ts';
import type {
  DownloadPermission,
  DownloadStreamResult,
  IMediaProvider,
  MediaFormat,
  MediaMetadata,
  ProviderInspectContext,
} from './types.ts';

const TWITTER_HOST_REGEX = /^((www|m|mobile)\.)?(twitter\.com|x\.com)$/i;

function extractTweetId(rawUrl: string): string | null {
  const match = rawUrl.match(/\/status\/(\d+)/i);
  return match?.[1] || null;
}

interface TwitterResolved {
  metadata: MediaMetadata;
  formats: MediaFormat[];
  permission: DownloadPermission;
}

async function probeMp4Variant(
  url: string,
  id: string,
  quality: string,
  label: string
): Promise<MediaFormat | null> {
  try {
    const ssrf = await validateSafeRemoteUrl(url);
    if (!ssrf.safe) return null;
    const head = await fetch(url, {
      method: 'HEAD',
      redirect: 'manual',
      signal: AbortSignal.timeout(5000),
    });
    if (!head.ok && head.status !== 405) return null;
    const ct = head.headers.get('content-type') || '';
    if (ct && !isAllowedMediaMimeType(ct, url)) return null;
    const lenHeader = head.headers.get('content-length');
    const sizeBytes = lenHeader ? Number(lenHeader) : undefined;
    const maxBytes = runtimeAdminSettings.maxFileSizeMb * 1024 * 1024 || envConfig.maxDownloadBytes;
    if (sizeBytes && sizeBytes > maxBytes) return null;
    const acceptRanges = (head.headers.get('accept-ranges') || '').toLowerCase();
    return {
      id,
      label,
      format: 'MP4',
      quality,
      mimeType: ct.split(';')[0].trim() || 'video/mp4',
      sizeBytes: Number.isFinite(sizeBytes) ? sizeBytes : undefined,
      resumable: acceptRanges.includes('bytes'),
      downloadUrl: url,
      kind: 'video',
    };
  } catch {
    return null;
  }
}

export class TwitterProvider implements IMediaProvider {
  readonly id = 'twitter' as const;
  readonly name = 'Twitter / X';
  readonly isConfigured = Boolean(envConfig.providers.twitterBearerToken);

  private readonly cache = new Map<string, { expiresAt: number; data: TwitterResolved }>();

  canHandle(url: string): boolean {
    try {
      const parsed = new URL(url.trim());
      return TWITTER_HOST_REGEX.test(parsed.hostname);
    } catch {
      return false;
    }
  }

  validateUrl(url: string): { valid: boolean; reason?: string } {
    if (!this.canHandle(url)) {
      return { valid: false, reason: 'Please enter a valid x.com or twitter.com status URL.' };
    }
    return { valid: true };
  }

  private async resolveTweet(rawUrl: string, userToken?: string): Promise<TwitterResolved> {
    const tokenKey = userToken
      ? crypto.createHash('sha256').update(userToken).digest('hex').slice(0, 12)
      : 'anon';
    const cacheKey = `${rawUrl.trim()}::${tokenKey}`;
    const cached = this.cache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }

    let title = 'X / Twitter Media Post';
    let author = 'X';
    let thumbnailUrl: string | undefined;
    let durationSec: number | undefined;
    let officialWatchUrl = rawUrl.trim();
    const formats: MediaFormat[] = [];

    const token = userToken || envConfig.providers.twitterBearerToken;
    const tweetId = extractTweetId(rawUrl);

    if (token && tweetId) {
      try {
        const apiUrl = new URL(`https://api.twitter.com/2/tweets/${encodeURIComponent(tweetId)}`);
        apiUrl.searchParams.set('tweet.fields', 'text,author_id');
        apiUrl.searchParams.set('expansions', 'attachments.media_keys,author_id');
        apiUrl.searchParams.set('media.fields', 'variants,preview_image_url,duration_ms,type,url');
        apiUrl.searchParams.set('user.fields', 'name,username');

        const apiResp = await fetch(apiUrl.toString(), {
          headers: { Authorization: `Bearer ${token}` },
          signal: AbortSignal.timeout(6000),
        });
        if (apiResp.ok) {
          const data = (await apiResp.json()) as {
            data?: { text?: string };
            includes?: {
              users?: Array<{ name?: string; username?: string }>;
              media?: Array<{
                type?: string;
                preview_image_url?: string;
                duration_ms?: number;
                variants?: Array<{ bit_rate?: number; content_type?: string; url?: string }>;
              }>;
            };
          };
          if (data.data?.text) title = data.data.text.slice(0, 180);
          const u = data.includes?.users?.[0];
          if (u?.name || u?.username) {
            author = u.name ? `${u.name}${u.username ? ` (@${u.username})` : ''}` : `@${u.username}`;
          }
          const media = data.includes?.media?.find(
            (m) => m.type === 'video' || m.type === 'animated_gif'
          );
          if (media) {
            if (media.preview_image_url) thumbnailUrl = media.preview_image_url;
            if (typeof media.duration_ms === 'number') {
              durationSec = Math.round(media.duration_ms / 1000);
            }
            const mp4Variants = (media.variants || [])
              .filter((v) => v.content_type === 'video/mp4' && v.url)
              .sort((a, b) => (b.bit_rate || 0) - (a.bit_rate || 0))
              .slice(0, 2);

            const probed = await Promise.all(
              mp4Variants.map((v, idx) => {
                const qLabel = idx === 0 ? '720p HD' : '480p SD';
                return probeMp4Variant(v.url!, `x-mp4-${idx}`, qLabel, `${qLabel} (MP4)`);
              })
            );
            for (const fmt of probed) {
              if (fmt) formats.push(fmt);
            }
          }
        }
      } catch {
        // Fallback to public oEmbed
      }
    }

    if (title === 'X / Twitter Media Post') {
      try {
        const oembedResp = await fetch(
          `https://publish.twitter.com/oembed?url=${encodeURIComponent(rawUrl.trim())}`,
          { signal: AbortSignal.timeout(5000) }
        );
        if (oembedResp.ok) {
          const data = (await oembedResp.json()) as {
            author_name?: string;
            url?: string;
          };
          if (data.author_name) {
            title = `Post by ${data.author_name}`;
            author = data.author_name;
          }
          if (data.url) officialWatchUrl = data.url;
        }
      } catch {
        // Fallback
      }
    }

    const hasAuth = Boolean(token);
    const result: TwitterResolved = {
      metadata: {
        title,
        author,
        thumbnailUrl,
        durationSec,
        sourceUrl: rawUrl,
        officialWatchUrl,
        platform: 'twitter',
        platformName: 'Twitter / X',
      },
      formats,
      permission:
        formats.length > 0
          ? {
              allowed: true,
              status: 'permitted',
              reason: 'Authorized X API v2 video stream verified and ready for download.',
              officialActionLabel: 'Open Post on X',
            }
          : {
              allowed: false,
              status: hasAuth ? 'official_view' : 'requires_credentials',
              reason: hasAuth
                ? 'X API token is active, but this post does not include an authorized downloadable MP4 stream.'
                : 'Connect your Twitter / X account (or configure TWITTER_BEARER_TOKEN) to inspect and download authorized X post videos.',
              setupInstructions:
                'Sign in with Twitter / X under Settings > Connected Social Accounts or configure TWITTER_CLIENT_ID & TWITTER_CLIENT_SECRET.',
              requiredEnvVars: ['TWITTER_CLIENT_ID', 'TWITTER_CLIENT_SECRET'],
              officialActionLabel: 'Open Post on X',
            },
    };

    this.cache.set(cacheKey, { expiresAt: Date.now() + 30_000, data: result });
    return result;
  }

  async getMetadata(url: string, context?: ProviderInspectContext): Promise<MediaMetadata> {
    return (await this.resolveTweet(url, context?.userToken)).metadata;
  }

  async getAvailableFormats(
    url: string,
    _metadata?: MediaMetadata,
    context?: ProviderInspectContext
  ): Promise<MediaFormat[]> {
    return (await this.resolveTweet(url, context?.userToken)).formats;
  }

  async getDownloadPermission(
    url: string,
    context?: ProviderInspectContext
  ): Promise<DownloadPermission> {
    return (await this.resolveTweet(url, context?.userToken)).permission;
  }

  async getDownloadStream(): Promise<DownloadStreamResult | null> {
    return null;
  }
}
