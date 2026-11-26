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

const INSTAGRAM_HOST_REGEX = /^((www|m)\.)?(instagram\.com|instagr\.am)$/i;

function extractInstagramShortcode(rawUrl: string): string | null {
  const match = rawUrl.match(/\/(?:reels?|p|tv)\/([A-Za-z0-9_-]+)/i);
  return match?.[1] || null;
}

interface InstagramResolved {
  metadata: MediaMetadata;
  formats: MediaFormat[];
  permission: DownloadPermission;
}

export class InstagramProvider implements IMediaProvider {
  readonly id = 'instagram' as const;
  readonly name = 'Instagram';
  readonly isConfigured = Boolean(envConfig.providers.instagramAccessToken);

  private readonly cache = new Map<string, { expiresAt: number; data: InstagramResolved }>();

  canHandle(url: string): boolean {
    try {
      const parsed = new URL(url.trim());
      return INSTAGRAM_HOST_REGEX.test(parsed.hostname);
    } catch {
      return false;
    }
  }

  validateUrl(url: string): { valid: boolean; reason?: string } {
    if (!this.canHandle(url)) {
      return { valid: false, reason: 'Please enter a valid instagram.com Reel or Post URL.' };
    }
    return { valid: true };
  }

  private async resolveInstagram(rawUrl: string, userToken?: string): Promise<InstagramResolved> {
    const tokenKey = userToken
      ? crypto.createHash('sha256').update(userToken).digest('hex').slice(0, 12)
      : 'anon';
    const cacheKey = `${rawUrl.trim()}::${tokenKey}`;
    const cached = this.cache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }

    const isReel = /\/(?:reels?|share\/reel)\b/i.test(rawUrl);
    let title = isReel ? 'Instagram Reel' : 'Instagram Media Post';
    let author = 'Instagram';
    let thumbnailUrl: string | undefined;
    const formats: MediaFormat[] = [];

    const token = userToken || envConfig.providers.instagramAccessToken;
    const shortcode = extractInstagramShortcode(rawUrl);

    if (token && shortcode) {
      try {
        const apiUrl = new URL('https://graph.instagram.com/me/media');
        apiUrl.searchParams.set(
          'fields',
          'id,caption,media_type,media_url,permalink,thumbnail_url,username'
        );
        apiUrl.searchParams.set('limit', '25');
        apiUrl.searchParams.set('access_token', token);

        const resp = await fetch(apiUrl.toString(), { signal: AbortSignal.timeout(6000) });
        if (resp.ok) {
          const payload = (await resp.json()) as {
            data?: Array<{
              caption?: string;
              media_type?: string;
              media_url?: string;
              permalink?: string;
              thumbnail_url?: string;
              username?: string;
            }>;
          };
          const matched = (payload.data || []).find((m) => m.permalink?.includes(shortcode));
          if (matched) {
            if (matched.caption) title = matched.caption.slice(0, 180);
            if (matched.username) author = `@${matched.username}`;
            if (matched.thumbnail_url) thumbnailUrl = matched.thumbnail_url;
            if (matched.media_url && matched.media_type === 'VIDEO') {
              const ssrf = await validateSafeRemoteUrl(matched.media_url);
              if (ssrf.safe) {
                const head = await fetch(matched.media_url, {
                  method: 'HEAD',
                  redirect: 'manual',
                  signal: AbortSignal.timeout(5000),
                }).catch(() => null);
                const ct = head?.headers.get('content-type') || '';
                const lenHeader = head?.headers.get('content-length');
                const sizeBytes = lenHeader ? Number(lenHeader) : undefined;
                const maxBytes =
                  runtimeAdminSettings.maxFileSizeMb * 1024 * 1024 || envConfig.maxDownloadBytes;
                if (
                  head &&
                  (head.ok || head.status === 405) &&
                  (!ct || isAllowedMediaMimeType(ct, matched.media_url)) &&
                  (!sizeBytes || sizeBytes <= maxBytes)
                ) {
                  formats.push({
                    id: 'ig-video',
                    label: 'Original (MP4)',
                    format: 'MP4',
                    quality: 'Original',
                    mimeType: ct.split(';')[0].trim() || 'video/mp4',
                    sizeBytes: Number.isFinite(sizeBytes) ? sizeBytes : undefined,
                    resumable: (head.headers.get('accept-ranges') || '')
                      .toLowerCase()
                      .includes('bytes'),
                    downloadUrl: matched.media_url,
                    kind: 'video',
                  });
                }
              }
            }
          }
        }
      } catch {
        // Fallback
      }
    }

    const hasAuth = Boolean(token);
    const result: InstagramResolved = {
      metadata: {
        title,
        author,
        thumbnailUrl,
        sourceUrl: rawUrl,
        officialWatchUrl: rawUrl,
        platform: 'instagram',
        platformName: 'Instagram',
      },
      formats,
      permission:
        formats.length > 0
          ? {
              allowed: true,
              status: 'permitted',
              reason: 'Authorized Instagram account video verified and ready for download.',
              officialActionLabel: 'Open on Instagram',
            }
          : {
              allowed: false,
              status: hasAuth ? 'official_view' : 'requires_credentials',
              reason: hasAuth
                ? 'Instagram account is connected. Downloading via Graph API is restricted to your own Professional account media.'
                : 'Connect your Instagram account (or configure INSTAGRAM_ACCESS_TOKEN) to access authorized Instagram Reel & Video exports.',
              setupInstructions:
                'Sign in with Instagram under Settings > Connected Social Accounts or configure INSTAGRAM_APP_ID & INSTAGRAM_APP_SECRET.',
              requiredEnvVars: ['INSTAGRAM_APP_ID', 'INSTAGRAM_APP_SECRET'],
              officialActionLabel: 'Open on Instagram',
            },
    };

    this.cache.set(cacheKey, { expiresAt: Date.now() + 30_000, data: result });
    return result;
  }

  async getMetadata(url: string, context?: ProviderInspectContext): Promise<MediaMetadata> {
    return (await this.resolveInstagram(url, context?.userToken)).metadata;
  }

  async getAvailableFormats(
    url: string,
    _metadata?: MediaMetadata,
    context?: ProviderInspectContext
  ): Promise<MediaFormat[]> {
    return (await this.resolveInstagram(url, context?.userToken)).formats;
  }

  async getDownloadPermission(
    url: string,
    context?: ProviderInspectContext
  ): Promise<DownloadPermission> {
    return (await this.resolveInstagram(url, context?.userToken)).permission;
  }

  async getDownloadStream(): Promise<DownloadStreamResult | null> {
    return null;
  }
}
