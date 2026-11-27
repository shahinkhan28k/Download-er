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

const FACEBOOK_HOST_REGEX =
  /^((www|m|web|l|lm|mbasic|touch|business)\.)?(facebook\.com|fb\.watch|fb\.com|fb\.me)$/i;

const DESKTOP_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

interface FacebookResolvedData {
  resolvedUrl: string;
  videoId: string | null;
  metadata: MediaMetadata;
  formats: MediaFormat[];
  permission: DownloadPermission;
}

interface CacheEntry {
  expiresAt: number;
  data: FacebookResolvedData;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&#39;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCodePoint(parseInt(dec, 10)));
}

function decodeJsonEscapedUrl(raw: string): string {
  return raw
    .replace(/\\u0025/gi, '%')
    .replace(/\\u0026/gi, '&')
    .replace(/\\u003d/gi, '=')
    .replace(/\\u002f/gi, '/')
    .replace(/\\\//g, '/');
}

function extractMetaTag(html: string, key: string): string | undefined {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern1 = new RegExp(
    `<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']+)["']`,
    'i'
  );
  const pattern2 = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${escaped}["']`,
    'i'
  );
  const match = html.match(pattern1) || html.match(pattern2);
  return match?.[1] ? decodeHtmlEntities(match[1].trim()) : undefined;
}

function extractCanonicalUrl(html: string): string | undefined {
  const match =
    html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i) ||
    html.match(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i);
  return match?.[1] ? decodeHtmlEntities(match[1].trim()) : undefined;
}

function extractTitleTag(html: string): string | undefined {
  const match = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  if (!match?.[1]) return undefined;
  const cleaned = decodeHtmlEntities(match[1].trim())
    .replace(/\s*\|\s*Facebook\s*$/i, '')
    .trim();
  if (!cleaned || /^log in|^facebook$/i.test(cleaned)) return undefined;
  return cleaned;
}

export function extractFacebookVideoId(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    const vParam = parsed.searchParams.get('v') || parsed.searchParams.get('video_id');
    if (vParam && /^\d{5,}$/.test(vParam)) return vParam;

    const pathMatch = parsed.pathname.match(
      /\/(?:reels?|videos?|watch|share\/[vr])\/(?:[^/]+\/)?(\d{5,})/i
    );
    if (pathMatch?.[1]) return pathMatch[1];

    const storyFbid = parsed.searchParams.get('story_fbid');
    if (storyFbid && /^\d{5,}$/.test(storyFbid)) return storyFbid;
  } catch {
    // Ignore malformed URL
  }
  return null;
}

export function unwrapFacebookShimUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl.trim());
    if (/^(l|lm)\.facebook\.com$/i.test(parsed.hostname) && parsed.pathname === '/l.php') {
      const target = parsed.searchParams.get('u');
      if (target && /^https?:\/\//i.test(target)) {
        return target;
      }
    }
  } catch {
    // Ignore
  }
  return rawUrl.trim();
}

function isFacebookLoginUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return /^\/(login|checkpoint|r\.php|recover)/i.test(parsed.pathname);
  } catch {
    return false;
  }
}

async function probeStreamFormat(
  streamUrl: string,
  id: string,
  quality: string,
  label: string
): Promise<MediaFormat | null> {
  try {
    let current = streamUrl;
    let resp: globalThis.Response | null = null;

    for (let hop = 0; hop < 3; hop++) {
      const ssrf = await validateSafeRemoteUrl(current);
      if (!ssrf.safe) return null;

      resp = await fetch(current, {
        method: 'HEAD',
        redirect: 'manual',
        headers: { 'User-Agent': DESKTOP_UA },
        signal: AbortSignal.timeout(5000),
      });

      if (resp.status >= 300 && resp.status < 400) {
        const loc = resp.headers.get('location');
        if (!loc) return null;
        current = new URL(loc, current).toString();
        continue;
      }
      break;
    }

    if (!resp || (!resp.ok && resp.status !== 405)) return null;

    const contentType = resp.headers.get('content-type') || '';
    if (!contentType || !isAllowedMediaMimeType(contentType, current)) {
      return null;
    }

    const sizeHeader = resp.headers.get('content-length');
    const sizeBytes = sizeHeader ? Number(sizeHeader) : undefined;
    const maxBytes = runtimeAdminSettings.maxFileSizeMb * 1024 * 1024 || envConfig.maxDownloadBytes;
    if (sizeBytes && sizeBytes > maxBytes) {
      return null;
    }

    const acceptRanges = (resp.headers.get('accept-ranges') || '').toLowerCase();
    return {
      id,
      label,
      format: 'MP4',
      quality,
      mimeType: contentType.split(';')[0].trim() || 'video/mp4',
      sizeBytes: Number.isFinite(sizeBytes) ? sizeBytes : undefined,
      resumable: acceptRanges.includes('bytes'),
      downloadUrl: current,
      kind: 'video',
    };
  } catch {
    return null;
  }
}

export class FacebookProvider implements IMediaProvider {
  readonly id = 'facebook' as const;
  readonly name = 'Facebook';
  readonly isConfigured = Boolean(envConfig.providers.facebookAccessToken);

  private readonly cache = new Map<string, CacheEntry>();
  private readonly inFlight = new Map<string, Promise<FacebookResolvedData>>();

  canHandle(url: string): boolean {
    try {
      const unwrapped = unwrapFacebookShimUrl(url);
      const parsed = new URL(unwrapped);
      return FACEBOOK_HOST_REGEX.test(parsed.hostname);
    } catch {
      return false;
    }
  }

  validateUrl(url: string): { valid: boolean; reason?: string } {
    if (!this.canHandle(url)) {
      return {
        valid: false,
        reason: 'Please enter a valid facebook.com or fb.watch video/reel link.',
      };
    }
    return { valid: true };
  }

  private async resolveFacebook(
    rawUrl: string,
    userToken?: string
  ): Promise<FacebookResolvedData> {
    const tokenKey = userToken
      ? crypto.createHash('sha256').update(userToken).digest('hex').slice(0, 12)
      : 'anon';
    const key = `${rawUrl.trim()}::${tokenKey}`;
    const cached = this.cache.get(key);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }

    const existingPromise = this.inFlight.get(key);
    if (existingPromise) {
      return existingPromise;
    }

    const promise = this.performResolve(rawUrl.trim(), userToken).finally(() => {
      this.inFlight.delete(key);
    });
    this.inFlight.set(key, promise);
    const data = await promise;
    this.cache.set(key, { expiresAt: Date.now() + 30_000, data });
    return data;
  }

  private async performResolve(rawUrl: string, userToken?: string): Promise<FacebookResolvedData> {
    let currentUrl = unwrapFacebookShimUrl(rawUrl);
    let lastCanonicalUrl = currentUrl;
    let html = '';

    // 1. SSRF-safe hop-by-hop redirect resolution for /share/v/, /share/r/, fb.watch, etc.
    try {
      for (let hop = 0; hop < 6; hop++) {
        const ssrf = await validateSafeRemoteUrl(currentUrl);
        if (!ssrf.safe) break;

        const resp = await fetch(currentUrl, {
          method: 'GET',
          redirect: 'manual',
          headers: {
            'User-Agent': DESKTOP_UA,
            Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
          },
          signal: AbortSignal.timeout(7000),
        });

        if (resp.status >= 300 && resp.status < 400) {
          const location = resp.headers.get('location');
          if (!location) break;
          const nextUrl = new URL(location, currentUrl).toString();
          if (isFacebookLoginUrl(nextUrl)) {
            try {
              const nextParsed = new URL(nextUrl);
              const nextParam = nextParsed.searchParams.get('next');
              if (nextParam && /^https?:\/\//i.test(nextParam) && !isFacebookLoginUrl(nextParam)) {
                lastCanonicalUrl = nextParam;
              }
            } catch {
              // Ignore
            }
            break;
          }
          currentUrl = nextUrl;
          lastCanonicalUrl = nextUrl;
          continue;
        }

        if (resp.ok) {
          const ct = resp.headers.get('content-type') || '';
          if (ct.includes('text/html') && resp.body) {
            const reader = resp.body.getReader();
            const chunks: Uint8Array[] = [];
            let total = 0;
            while (total < 512 * 1024) {
              const { done, value } = await reader.read();
              if (done || !value) break;
              chunks.push(value);
              total += value.byteLength;
            }
            await reader.cancel().catch(() => {});
            html = Buffer.concat(chunks.map((c) => Buffer.from(c))).toString('utf-8');
          }
        }
        break;
      }
    } catch {
      // Network timeout or upstream refusal; continue gracefully with canonical/fallback metadata
    }

    // Refine canonical URL from HTML tags if present
    const ogUrl = html ? extractMetaTag(html, 'og:url') || extractCanonicalUrl(html) : undefined;
    if (ogUrl && /^https?:\/\//i.test(ogUrl) && !isFacebookLoginUrl(ogUrl)) {
      lastCanonicalUrl = ogUrl;
    }

    const videoId =
      extractFacebookVideoId(lastCanonicalUrl) || extractFacebookVideoId(currentUrl) || extractFacebookVideoId(rawUrl);

    const isReel = /\/reels?\//i.test(lastCanonicalUrl) || /\/share\/r\//i.test(rawUrl);
    let title =
      (html && (extractMetaTag(html, 'og:title') || extractMetaTag(html, 'twitter:title') || extractTitleTag(html))) ||
      (isReel ? 'Facebook Reel' : 'Facebook Video');
    let author = (html && extractMetaTag(html, 'og:site_name')) || 'Facebook';
    let thumbnailUrl = html
      ? extractMetaTag(html, 'og:image') || extractMetaTag(html, 'twitter:image')
      : undefined;
    let durationSec: number | undefined;
    const formats: MediaFormat[] = [];

    // 2. Authorized Meta Graph API retrieval (user OAuth token or server token)
    const token = userToken || envConfig.providers.facebookAccessToken;
    if (token && videoId) {
      try {
        const graphUrl = new URL(`https://graph.facebook.com/v20.0/${encodeURIComponent(videoId)}`);
        graphUrl.searchParams.set(
          'fields',
          'id,title,description,length,picture,source,permalink_url,from'
        );
        graphUrl.searchParams.set('access_token', token);

        const graphResp = await fetch(graphUrl.toString(), {
          signal: AbortSignal.timeout(6000),
        });
        if (graphResp.ok) {
          const gData = (await graphResp.json()) as {
            title?: string;
            description?: string;
            length?: number;
            picture?: string;
            source?: string;
            permalink_url?: string;
            from?: { name?: string };
          };
          if (gData.title || gData.description) {
            title = (gData.title || gData.description || title).slice(0, 180);
          }
          if (gData.from?.name) author = gData.from.name;
          if (gData.picture) thumbnailUrl = gData.picture;
          if (typeof gData.length === 'number') durationSec = Math.round(gData.length);
          if (gData.permalink_url) lastCanonicalUrl = gData.permalink_url;

          if (gData.source) {
            const probed = await probeStreamFormat(
              gData.source,
              'fb-graph-source',
              'Original HD',
              'Original HD (MP4)'
            );
            if (probed) formats.push(probed);
          }
        }
      } catch {
        // Fallback to OpenGraph/public inspection
      }
    }

    // 3. Public OpenGraph / native public stream URL discovery (strictly verified via SSRF + HEAD)
    if (formats.length === 0 && html) {
      const candidateUrls: Array<{ url: string; id: string; quality: string; label: string }> = [];

      const hdMatch = html.match(
        /"(?:browser_native_hd_url|playable_url_quality_hd|hd_src|hd_src_no_ratelimit)"\s*:\s*"(https?:[^"]+)"/
      );
      if (hdMatch?.[1]) {
        candidateUrls.push({
          url: decodeJsonEscapedUrl(hdMatch[1]),
          id: 'fb-hd',
          quality: '720p HD',
          label: '720p HD (MP4)',
        });
      }

      const sdMatch = html.match(
        /"(?:browser_native_sd_url|playable_url|sd_src|sd_src_no_ratelimit)"\s*:\s*"(https?:[^"]+)"/
      );
      if (sdMatch?.[1]) {
        candidateUrls.push({
          url: decodeJsonEscapedUrl(sdMatch[1]),
          id: 'fb-sd',
          quality: '480p SD',
          label: '480p SD (MP4)',
        });
      }

      const ogVideo =
        extractMetaTag(html, 'og:video:secure_url') || extractMetaTag(html, 'og:video');
      if (ogVideo && candidateUrls.length === 0) {
        candidateUrls.push({
          url: ogVideo,
          id: 'fb-og',
          quality: 'Original',
          label: 'Original (MP4)',
        });
      }

      const probedList = await Promise.all(
        candidateUrls.slice(0, 2).map((c) => probeStreamFormat(c.url, c.id, c.quality, c.label))
      );
      for (const fmt of probedList) {
        if (fmt) formats.push(fmt);
      }
    }

    // 4. Public Facebook oEmbed fallback when HTML metadata was masked
    if ((title === 'Facebook Reel' || title === 'Facebook Video') && lastCanonicalUrl) {
      try {
        const oembedResp = await fetch(
          `https://www.facebook.com/plugins/video/oembed.json/?url=${encodeURIComponent(lastCanonicalUrl)}`,
          {
            headers: { 'User-Agent': DESKTOP_UA },
            signal: AbortSignal.timeout(4000),
          }
        );
        if (oembedResp.ok) {
          const oData = (await oembedResp.json()) as {
            title?: string;
            author_name?: string;
          };
          if (oData.title) title = oData.title.slice(0, 180);
          if (oData.author_name) author = oData.author_name;
        }
      } catch {
        // Ignore oEmbed failure
      }
    }

    const embedUrl =
      videoId || /\/(?:reels?|videos?|watch)\b/i.test(lastCanonicalUrl)
        ? `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(lastCanonicalUrl)}&show_text=false`
        : undefined;

    const metadata: MediaMetadata = {
      title,
      author,
      thumbnailUrl,
      durationSec,
      sourceUrl: rawUrl.trim(),
      officialWatchUrl: lastCanonicalUrl,
      embedUrl,
      platform: 'facebook',
      platformName: 'Facebook',
    };

    const hasAuth = Boolean(userToken || this.isConfigured);
    const permission: DownloadPermission =
      formats.length > 0
        ? {
            allowed: true,
            status: 'permitted',
            reason: userToken
              ? 'Authorized Facebook account video stream verified and ready for download.'
              : 'Verified Facebook video stream ready for download.',
            officialActionLabel: 'Open on Facebook',
          }
        : !hasAuth
          ? {
              allowed: false,
              status: 'requires_credentials',
              reason:
                'This Facebook link was resolved, but Facebook did not expose a direct public MP4 stream. Connect your Facebook account or configure FACEBOOK_ACCESS_TOKEN for authorized videos.',
              setupInstructions:
                'Sign in with Facebook under Settings > Connected Social Accounts (or configure FACEBOOK_APP_ID / FACEBOOK_APP_SECRET on the server).',
              requiredEnvVars: ['FACEBOOK_APP_ID', 'FACEBOOK_APP_SECRET'],
              officialActionLabel: 'Open on Facebook',
            }
          : {
              allowed: false,
              status: 'official_view',
              reason:
                'This Facebook video is private, login-restricted, or does not permit Graph API export for the connected account.',
              officialActionLabel: 'Open on Facebook',
            };

    return {
      resolvedUrl: lastCanonicalUrl,
      videoId,
      metadata,
      formats,
      permission,
    };
  }

  async getMetadata(url: string, context?: ProviderInspectContext): Promise<MediaMetadata> {
    const resolved = await this.resolveFacebook(url, context?.userToken);
    return resolved.metadata;
  }

  async getAvailableFormats(
    url: string,
    _metadata?: MediaMetadata,
    context?: ProviderInspectContext
  ): Promise<MediaFormat[]> {
    const resolved = await this.resolveFacebook(url, context?.userToken);
    return resolved.formats;
  }

  async getDownloadPermission(
    url: string,
    context?: ProviderInspectContext
  ): Promise<DownloadPermission> {
    const resolved = await this.resolveFacebook(url, context?.userToken);
    return resolved.permission;
  }

  async getDownloadStream(): Promise<DownloadStreamResult | null> {
    return null;
  }
}
