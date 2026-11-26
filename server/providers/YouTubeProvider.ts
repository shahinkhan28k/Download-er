import { envConfig } from '../config/env.ts';
import type {
  DownloadPermission,
  DownloadStreamResult,
  IMediaProvider,
  MediaFormat,
  MediaMetadata,
  ProviderInspectContext,
} from './types.ts';

const YOUTUBE_HOST_REGEX = /^(www\.|m\.|music\.)?(youtube\.com|youtu\.be)$/i;

export function extractYouTubeVideoId(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (!YOUTUBE_HOST_REGEX.test(parsed.hostname)) return null;
    if (parsed.hostname === 'youtu.be') {
      return parsed.pathname.slice(1).split('/')[0] || null;
    }
    if (
      parsed.pathname.startsWith('/shorts/') ||
      parsed.pathname.startsWith('/embed/') ||
      parsed.pathname.startsWith('/live/')
    ) {
      return parsed.pathname.split('/')[2] || null;
    }
    return parsed.searchParams.get('v');
  } catch {
    return null;
  }
}

export class YouTubeProvider implements IMediaProvider {
  readonly id = 'youtube' as const;
  readonly name = 'YouTube';
  readonly isConfigured = Boolean(envConfig.providers.youtubeApiKey);

  canHandle(url: string): boolean {
    try {
      const parsed = new URL(url.trim());
      return YOUTUBE_HOST_REGEX.test(parsed.hostname);
    } catch {
      return false;
    }
  }

  validateUrl(url: string): { valid: boolean; reason?: string } {
    if (!this.canHandle(url)) {
      return { valid: false, reason: 'Not a valid YouTube URL.' };
    }
    const videoId = extractYouTubeVideoId(url);
    if (!videoId) {
      return {
        valid: false,
        reason: 'Could not find a valid YouTube video ID in this URL.',
      };
    }
    return { valid: true };
  }

  async getMetadata(url: string, context?: ProviderInspectContext): Promise<MediaMetadata> {
    const videoId = extractYouTubeVideoId(url);
    const officialWatchUrl = videoId
      ? `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`
      : url;
    const embedUrl = videoId
      ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`
      : undefined;

    if (context?.userToken && videoId) {
      try {
        const ytApiResp = await fetch(
          `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${encodeURIComponent(videoId)}`,
          {
            headers: { Authorization: `Bearer ${context.userToken}` },
            signal: AbortSignal.timeout(5000),
          }
        );
        if (ytApiResp.ok) {
          const ytData = (await ytApiResp.json()) as {
            items?: Array<{
              snippet?: {
                title?: string;
                channelTitle?: string;
                thumbnails?: { high?: { url?: string }; medium?: { url?: string } };
              };
            }>;
          };
          const sn = ytData.items?.[0]?.snippet;
          if (sn) {
            return {
              title: sn.title || 'YouTube Video',
              author: sn.channelTitle || 'YouTube Creator',
              thumbnailUrl: sn.thumbnails?.high?.url || sn.thumbnails?.medium?.url,
              sourceUrl: url,
              officialWatchUrl,
              embedUrl,
              platform: 'youtube',
              platformName: 'YouTube',
            };
          }
        }
      } catch {
        // Fallback to oEmbed
      }
    }

    try {
      const oembedResp = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(officialWatchUrl)}&format=json`,
        { signal: AbortSignal.timeout(5000) }
      );
      if (oembedResp.ok) {
        const data = (await oembedResp.json()) as {
          title?: string;
          author_name?: string;
          thumbnail_url?: string;
        };
        return {
          title: data.title || 'YouTube Video',
          author: data.author_name || 'YouTube Creator',
          thumbnailUrl: data.thumbnail_url,
          sourceUrl: url,
          officialWatchUrl,
          embedUrl,
          platform: 'youtube',
          platformName: 'YouTube',
        };
      }
    } catch {
      // Fallback to basic verified videoId metadata
    }

    return {
      title: videoId ? `YouTube Video (${videoId})` : 'YouTube Video',
      author: 'YouTube',
      sourceUrl: url,
      officialWatchUrl,
      embedUrl,
      platform: 'youtube',
      platformName: 'YouTube',
    };
  }

  async getAvailableFormats(): Promise<MediaFormat[]> {
    // YouTube ToS restricts unauthorized stream downloads; return empty formats honestly.
    return [];
  }

  async getDownloadPermission(): Promise<DownloadPermission> {
    return {
      allowed: false,
      status: 'official_view',
      reason:
        'Direct file downloading from YouTube is not permitted under YouTube Terms of Service. You can watch it immediately using the official embedded player or open it in YouTube.',
      officialActionLabel: 'Play Embedded / Open YouTube',
      requiredEnvVars: ['YOUTUBE_API_KEY (optional for discovery search)'],
    };
  }

  async getDownloadStream(): Promise<DownloadStreamResult | null> {
    return null;
  }
}
