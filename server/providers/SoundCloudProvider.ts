import { envConfig } from '../config/env.ts';
import type {
  DownloadPermission,
  DownloadStreamResult,
  IMediaProvider,
  MediaFormat,
  MediaMetadata,
  ProviderInspectContext,
} from './types.ts';

const SOUNDCLOUD_HOST_REGEX = /^((www|m|on)\.)?soundcloud\.com$/i;

export class SoundCloudProvider implements IMediaProvider {
  readonly id = 'soundcloud' as const;
  readonly name = 'SoundCloud';
  readonly isConfigured = Boolean(envConfig.providers.soundcloudClientId);

  canHandle(url: string): boolean {
    try {
      const parsed = new URL(url.trim());
      return SOUNDCLOUD_HOST_REGEX.test(parsed.hostname);
    } catch {
      return false;
    }
  }

  validateUrl(url: string): { valid: boolean; reason?: string } {
    if (!this.canHandle(url)) {
      return { valid: false, reason: 'Please enter a valid soundcloud.com track URL.' };
    }
    return { valid: true };
  }

  async getMetadata(url: string): Promise<MediaMetadata> {
    const cleanUrl = url.trim();
    const embedUrl = `https://w.soundcloud.com/player/?url=${encodeURIComponent(cleanUrl)}&color=%23FFD21F&auto_play=false`;
    try {
      const oembedResp = await fetch(
        `https://soundcloud.com/oembed?format=json&url=${encodeURIComponent(cleanUrl)}`,
        { signal: AbortSignal.timeout(5000) }
      );
      if (oembedResp.ok) {
        const data = (await oembedResp.json()) as {
          title?: string;
          author_name?: string;
          thumbnail_url?: string;
        };
        return {
          title: data.title || 'SoundCloud Track',
          author: data.author_name || 'SoundCloud Artist',
          thumbnailUrl: data.thumbnail_url,
          sourceUrl: cleanUrl,
          officialWatchUrl: cleanUrl,
          embedUrl,
          platform: 'soundcloud',
          platformName: 'SoundCloud',
        };
      }
    } catch {
      // Fallback
    }

    return {
      title: 'SoundCloud Audio',
      author: 'SoundCloud',
      sourceUrl: cleanUrl,
      officialWatchUrl: cleanUrl,
      embedUrl,
      platform: 'soundcloud',
      platformName: 'SoundCloud',
    };
  }

  async getAvailableFormats(): Promise<MediaFormat[]> {
    return [];
  }

  async getDownloadPermission(
    _url?: string,
    context?: ProviderInspectContext
  ): Promise<DownloadPermission> {
    const hasAuth = Boolean(context?.userToken || this.isConfigured);
    return {
      allowed: false,
      status: hasAuth ? 'official_view' : 'requires_credentials',
      reason: hasAuth
        ? 'SoundCloud official streaming embed is available. Direct audio file download is only permitted for tracks marked downloadable by the creator.'
        : 'Connect your SoundCloud account or set SOUNDCLOUD_CLIENT_ID. You can play this track via the official SoundCloud embedded player.',
      setupInstructions:
        'Sign in with SoundCloud under Settings > Connected Social Accounts or set SOUNDCLOUD_CLIENT_ID & SOUNDCLOUD_CLIENT_SECRET.',
      requiredEnvVars: ['SOUNDCLOUD_CLIENT_ID', 'SOUNDCLOUD_CLIENT_SECRET'],
      officialActionLabel: 'Play Embedded / Open SoundCloud',
    };
  }

  async getDownloadStream(): Promise<DownloadStreamResult | null> {
    return null;
  }
}
