import { describe, expect, it } from 'vitest';
import {
  detectPlatformFromUrl,
  extractUrlFromSharedText,
} from '../providers/platformRegistry';
import { DirectMediaProvider } from '../../server/providers/DirectMediaProvider';
import {
  FacebookProvider,
  extractFacebookVideoId,
  unwrapFacebookShimUrl,
} from '../../server/providers/FacebookProvider';
import { ProviderRegistryMockable } from './helpers';
import { YouTubeProvider, extractYouTubeVideoId } from '../../server/providers/YouTubeProvider';
import { TikTokProvider } from '../../server/providers/TikTokProvider';
import {
  isAllowedMediaMimeType,
  isPrivateOrReservedIp,
  sanitizeFilename,
  validateSafeRemoteUrl,
} from '../../server/security/ssrfGuard';
import { isEphemeralPreviewHost } from '../config/apiBase';
import { inspectBrowserPage } from '../../server/services/browserInspectorService';
import {
  buildAuthorizationUrl,
  getProviderCatalog,
  isValidSocialProvider,
  resolveSafeAppOrigin,
} from '../../server/services/socialAuthService';
import { formatBytes, formatDuration, formatEta, formatSpeed } from '../utils/formatters';

describe('FlashDown Smart Link Detection & URL Extraction', () => {
  it('detects all supported platforms accurately', () => {
    expect(detectPlatformFromUrl('https://www.youtube.com/watch?v=aqz-KE-bpKQ')).toBe('youtube');
    expect(detectPlatformFromUrl('https://youtu.be/aqz-KE-bpKQ')).toBe('youtube');
    expect(detectPlatformFromUrl('https://www.facebook.com/watch/?v=12345')).toBe('facebook');
    expect(detectPlatformFromUrl('https://www.facebook.com/share/r/15Zexample/')).toBe('facebook');
    expect(detectPlatformFromUrl('https://fb.watch/abc123xyz/')).toBe('facebook');
    expect(detectPlatformFromUrl('https://lm.facebook.com/l.php?u=https%3A%2F%2Ffb.watch%2Fxyz')).toBe('facebook');
    expect(detectPlatformFromUrl('https://www.instagram.com/reel/abc123/')).toBe('instagram');
    expect(detectPlatformFromUrl('https://www.tiktok.com/@creator/video/12345')).toBe('tiktok');
    expect(detectPlatformFromUrl('https://x.com/user/status/12345')).toBe('twitter');
    expect(detectPlatformFromUrl('https://soundcloud.com/artist/track')).toBe('soundcloud');
    expect(detectPlatformFromUrl('https://cdn.example.com/clip.mp4')).toBe('direct');
    expect(detectPlatformFromUrl('/api/samples/tokyo-rain-720p.mp4')).toBe('direct');
  });

  it('unwraps Facebook link shims and extracts video IDs cleanly', () => {
    expect(
      unwrapFacebookShimUrl('https://l.facebook.com/l.php?u=https%3A%2F%2Fwww.facebook.com%2Freel%2F987654321')
    ).toBe('https://www.facebook.com/reel/987654321');
    expect(extractFacebookVideoId('https://www.facebook.com/reel/987654321/')).toBe('987654321');
    expect(extractFacebookVideoId('https://www.facebook.com/watch/?v=123456789')).toBe('123456789');
    expect(extractYouTubeVideoId('https://www.youtube.com/live/jfKfPfyJRdk')).toBe('jfKfPfyJRdk');
    const fb = new FacebookProvider();
    expect(fb.canHandle('https://www.facebook.com/share/v/1AbCdEfGh/')).toBe(true);
    expect(fb.canHandle('https://fb.watch/abc123/')).toBe(true);
  });

  it('extracts clean URL from Android shared text payloads', () => {
    expect(
      extractUrlFromSharedText('Check out this video https://www.tiktok.com/@demo/video/999!')
    ).toBe('https://www.tiktok.com/@demo/video/999!');
    expect(extractUrlFromSharedText('/api/samples/midnight-session.mp3')).toBe(
      '/api/samples/midnight-session.mp3'
    );
    expect(extractUrlFromSharedText('plain text without link')).toBeNull();
  });
});

describe('Security: SSRF Guard & MIME Validation', () => {
  it('blocks loopback, private RFC1918, and cloud metadata IPs', () => {
    expect(isPrivateOrReservedIp('127.0.0.1')).toBe(true);
    expect(isPrivateOrReservedIp('10.0.0.5')).toBe(true);
    expect(isPrivateOrReservedIp('172.16.0.1')).toBe(true);
    expect(isPrivateOrReservedIp('192.168.1.10')).toBe(true);
    expect(isPrivateOrReservedIp('169.254.169.254')).toBe(true);
    expect(isPrivateOrReservedIp('::1')).toBe(true);
    expect(isPrivateOrReservedIp('8.8.8.8')).toBe(false);
  });

  it('rejects localhost and non-HTTP schemes in validateSafeRemoteUrl', async () => {
    const localRes = await validateSafeRemoteUrl('http://localhost:3000/secret');
    expect(localRes.safe).toBe(false);

    const fileRes = await validateSafeRemoteUrl('file:///etc/passwd');
    expect(fileRes.safe).toBe(false);

    const sampleRes = await validateSafeRemoteUrl('/api/samples/tokyo-rain-720p.mp4');
    expect(sampleRes.safe).toBe(true);
    expect(sampleRes.isInternalSample).toBe(true);
  });

  it('validates media MIME types and sanitizes filenames', () => {
    expect(isAllowedMediaMimeType('video/mp4')).toBe(true);
    expect(isAllowedMediaMimeType('audio/mpeg')).toBe(true);
    expect(isAllowedMediaMimeType('text/html')).toBe(false);
    expect(sanitizeFilename('../../etc/passwd')).toBe('etc_passwd.mp4');
    expect(sanitizeFilename('Tokyo Rain 720p.mp4')).toBe('Tokyo_Rain_720p.mp4');
  });
});

describe('Provider Contracts & Download Permissions', () => {
  it('verifies DirectMediaProvider permits built-in sample media with Range support', async () => {
    const direct = new DirectMediaProvider();
    expect(direct.canHandle('/api/samples/tokyo-rain-720p.mp4')).toBe(true);
    const perm = await direct.getDownloadPermission('/api/samples/tokyo-rain-720p.mp4');
    expect(perm.allowed).toBe(true);
    const formats = await direct.getAvailableFormats('/api/samples/tokyo-rain-720p.mp4');
    expect(formats.length).toBeGreaterThanOrEqual(2);
    expect(formats[0].resumable).toBe(true);
    const stream = await direct.getDownloadStream('/api/samples/tokyo-rain-720p.mp4', 'bytes=0-1023');
    expect(stream?.status).toBe(206);
    expect(stream?.contentLength).toBe(1024);
  });

  it('verifies YouTubeProvider honestly restricts direct downloads and offers official embed', async () => {
    const yt = new YouTubeProvider();
    expect(yt.canHandle('https://www.youtube.com/watch?v=aqz-KE-bpKQ')).toBe(true);
    expect(yt.validateUrl('https://www.youtube.com/watch?v=aqz-KE-bpKQ').valid).toBe(true);
    const perm = await yt.getDownloadPermission();
    expect(perm.allowed).toBe(false);
    expect(perm.status).toBe('official_view');
    expect(await yt.getAvailableFormats()).toEqual([]);
  });

  it('verifies TikTokProvider reports credential requirements without fake URLs', async () => {
    const tt = new TikTokProvider();
    expect(tt.canHandle('https://www.tiktok.com/@demo/video/123')).toBe(true);
    const perm = await tt.getDownloadPermission();
    expect(perm.allowed).toBe(false);
    expect(await tt.getAvailableFormats()).toEqual([]);
  });

  it('formats sizes, speeds, ETAs, and durations cleanly', () => {
    expect(formatBytes(1024 * 1024)).toBe('1.00 MB');
    expect(formatSpeed(512 * 1024)).toBe('512.0 KB/s');
    expect(formatEta(75)).toBe('1m 15s');
    expect(formatDuration(125)).toBe('02:05');
    expect(ProviderRegistryMockable).toBeDefined();
  });
});

describe('Social OAuth Service & Unified Domain Linking', () => {
  it('exposes all 6 social providers and builds domain-matched callback URLs', () => {
    const catalog = getProviderCatalog();
    expect(catalog.map((p) => p.id)).toEqual([
      'facebook',
      'youtube',
      'twitter',
      'instagram',
      'tiktok',
      'soundcloud',
    ]);
    expect(isValidSocialProvider('facebook')).toBe(true);
    expect(isValidSocialProvider('unknown_provider' as string)).toBe(false);

    const origin = 'https://download-er-com.onrender.com';
    const res = buildAuthorizationUrl('facebook', 'session_test_1', origin);
    expect(res.callbackUrl).toBe(`${origin}/api/social-auth/facebook/callback`);
    expect(res.requiredEnvVars).toEqual(['FACEBOOK_APP_ID', 'FACEBOOK_APP_SECRET']);
  });

  it('rejects untrusted redirect origins and allows Cloud Run, Render, proxy-forwarded, and localhost origins', () => {
    const fakeReq = { headers: {} } as unknown as import('express').Request;
    const cloudRunOrigin = 'https://flashdown-service-abc123.a.run.app';
    const renderOrigin = 'https://download-er-com.onrender.com';
    const trustedOrigin =
      'https://ais-dev-nu2pqgc6kwdbykygmteymf-164353226431.asia-east1.run.app';
    expect(resolveSafeAppOrigin(fakeReq, cloudRunOrigin)).toBe(cloudRunOrigin);
    expect(resolveSafeAppOrigin(fakeReq, renderOrigin)).toBe(renderOrigin);
    expect(resolveSafeAppOrigin(fakeReq, trustedOrigin)).toBe(trustedOrigin);
    expect(resolveSafeAppOrigin(fakeReq, 'https://evil.example.com')).not.toBe(
      'https://evil.example.com'
    );
    expect(resolveSafeAppOrigin(fakeReq, 'http://flashdown-service-abc123.a.run.app')).not.toBe(
      'http://flashdown-service-abc123.a.run.app'
    );

    const proxiedReq = {
      headers: {
        'x-forwarded-proto': 'https',
        'x-forwarded-host': 'media.customdomain.example',
      },
    } as unknown as import('express').Request;
    expect(resolveSafeAppOrigin(proxiedReq, 'https://media.customdomain.example')).toBe(
      'https://media.customdomain.example'
    );
    expect(resolveSafeAppOrigin(proxiedReq)).toBe('https://media.customdomain.example');
  });
});

describe('Mini Browser & Dynamic Cloud Run Domain Guard', () => {
  it('identifies ephemeral preview hosts while keeping production Cloud Run URLs', () => {
    expect(
      isEphemeralPreviewHost('https://ais-pre-nu2pqgc6kwdbykygmteymf-164353226431.asia-east1.run.app')
    ).toBe(true);
    expect(isEphemeralPreviewHost('https://flashdown-prod-12345.a.run.app')).toBe(false);
  });

  it('blocks private/localhost URLs in browser page inspection', async () => {
    await expect(inspectBrowserPage('http://127.0.0.1:3000/secret')).rejects.toThrow();
    await expect(inspectBrowserPage('http://169.254.169.254/latest/meta-data')).rejects.toThrow();
  });
});


