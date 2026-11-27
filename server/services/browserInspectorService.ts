import { validateSafeRemoteUrl } from '../security/ssrfGuard.ts';
import { extractFacebookVideoId, unwrapFacebookShimUrl } from '../providers/FacebookProvider.ts';
import { extractYouTubeVideoId } from '../providers/YouTubeProvider.ts';

export interface BrowserDetectedStream {
  url: string;
  label: string;
  kind: 'video' | 'audio';
  mimeType: string;
}

export interface BrowserPageLink {
  title: string;
  url: string;
}

export interface BrowserPageInspectResult {
  finalUrl: string;
  hostname: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  embedUrl?: string;
  isDirectMedia: boolean;
  detectedStreams: BrowserDetectedStream[];
  links: BrowserPageLink[];
}

const BROWSER_UA =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36';

function decodeHtml(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&#39;/g, "'")
    .trim();
}

function decodeJsonUrl(str: string): string {
  return str
    .replace(/\\u0025/gi, '%')
    .replace(/\\u0026/gi, '&')
    .replace(/\\u003d/gi, '=')
    .replace(/\\u002f/gi, '/')
    .replace(/\\\//g, '/');
}

function getMetaContent(html: string, name: string): string | undefined {
  const esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m =
    html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${esc}["'][^>]+content=["']([^"']+)["']`, 'i')) ||
    html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${esc}["']`, 'i'));
  return m?.[1] ? decodeHtml(m[1]) : undefined;
}

function resolveEmbedUrl(targetUrl: string): string | undefined {
  const ytId = extractYouTubeVideoId(targetUrl);
  if (ytId) {
    return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId)}`;
  }
  const fbId = extractFacebookVideoId(targetUrl);
  if (fbId || /facebook\.com\/(?:reels?|videos?|watch)/i.test(targetUrl)) {
    return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(targetUrl)}&show_text=false`;
  }
  const dmMatch = targetUrl.match(/dailymotion\.com\/video\/([a-zA-Z0-9]+)/i);
  if (dmMatch?.[1]) {
    return `https://www.dailymotion.com/embed/video/${encodeURIComponent(dmMatch[1])}`;
  }
  const vimeoMatch = targetUrl.match(/vimeo\.com\/(\d+)/i);
  if (vimeoMatch?.[1]) {
    return `https://player.vimeo.com/video/${encodeURIComponent(vimeoMatch[1])}`;
  }
  return undefined;
}

export async function inspectBrowserPage(rawUrl: string): Promise<BrowserPageInspectResult> {
  let currentUrl = unwrapFacebookShimUrl(rawUrl.trim());
  let parsedInitial = new URL(currentUrl);
  if (parsedInitial.protocol !== 'http:' && parsedInitial.protocol !== 'https:') {
    throw new Error('Only http:// and https:// URLs can be opened in the browser.');
  }

  let resp: globalThis.Response | null = null;
  for (let hop = 0; hop < 5; hop++) {
    const check = await validateSafeRemoteUrl(currentUrl);
    if (!check.safe) {
      throw new Error(check.reason || 'Blocked unsafe destination URL.');
    }

    resp = await fetch(currentUrl, {
      method: 'GET',
      redirect: 'manual',
      headers: {
        'User-Agent': BROWSER_UA,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(9000),
    });

    if (resp.status >= 300 && resp.status < 400) {
      const loc = resp.headers.get('location');
      if (!loc) break;
      currentUrl = new URL(loc, currentUrl).toString();
      continue;
    }
    break;
  }

  const finalParsed = new URL(currentUrl);
  const embedUrl = resolveEmbedUrl(currentUrl);

  if (!resp || !resp.ok) {
    return {
      finalUrl: currentUrl,
      hostname: finalParsed.hostname,
      title: finalParsed.hostname,
      description:
        'This site returned a restricted response to background preview. Use the Android WebView browser or Inspect URL directly.',
      embedUrl,
      isDirectMedia: false,
      detectedStreams: [],
      links: [],
    };
  }

  const ct = (resp.headers.get('content-type') || '').toLowerCase();
  if (ct.startsWith('video/') || ct.startsWith('audio/')) {
    await resp.body?.cancel().catch(() => {});
    const isAudio = ct.startsWith('audio/');
    return {
      finalUrl: currentUrl,
      hostname: finalParsed.hostname,
      title: decodeURIComponent(finalParsed.pathname.split('/').pop() || finalParsed.hostname),
      isDirectMedia: true,
      detectedStreams: [
        {
          url: currentUrl,
          label: isAudio ? 'Direct Audio Stream' : 'Direct Video Stream',
          kind: isAudio ? 'audio' : 'video',
          mimeType: ct.split(';')[0].trim(),
        },
      ],
      links: [],
    };
  }

  let html = '';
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

  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  const title =
    getMetaContent(html, 'og:title') ||
    getMetaContent(html, 'twitter:title') ||
    (titleMatch?.[1] ? decodeHtml(titleMatch[1]) : '') ||
    finalParsed.hostname;

  const description =
    getMetaContent(html, 'og:description') || getMetaContent(html, 'description');
  const thumbnailUrl =
    getMetaContent(html, 'og:image') || getMetaContent(html, 'twitter:image');

  const rawStreamCandidates: Array<{ url: string; label: string; kind: 'video' | 'audio'; mimeType: string }> = [];
  const seenStreams = new Set<string>();

  const pushCandidate = (candidateUrl: string, label: string, kind: 'video' | 'audio', mimeType: string) => {
    try {
      const resolved = new URL(candidateUrl, currentUrl).toString();
      if (!/^https?:\/\//i.test(resolved) || seenStreams.has(resolved)) return;
      seenStreams.add(resolved);
      rawStreamCandidates.push({ url: resolved, label, kind, mimeType });
    } catch {
      // Ignore malformed candidate
    }
  };

  const ogVideo = getMetaContent(html, 'og:video:secure_url') || getMetaContent(html, 'og:video');
  if (ogVideo && /\.(mp4|webm|m4v|mp3|m4a)/i.test(ogVideo)) {
    pushCandidate(ogVideo, 'Page Video (OG)', 'video', 'video/mp4');
  }

  for (const m of html.matchAll(/<(?:video|source|audio)[^>]+src=["']([^"']+)["']/gi)) {
    const src = decodeHtml(m[1]);
    const isAudio = /\.(mp3|m4a|aac|wav|ogg)/i.test(src);
    pushCandidate(src, isAudio ? 'Embedded Audio' : 'Embedded HTML5 Video', isAudio ? 'audio' : 'video', isAudio ? 'audio/mpeg' : 'video/mp4');
  }

  for (const m of html.matchAll(
    /"(?:browser_native_hd_url|playable_url_quality_hd|hd_src|browser_native_sd_url|playable_url|sd_src)"\s*:\s*"(https?:[^"]+)"/gi
  )) {
    pushCandidate(decodeJsonUrl(m[1]), 'Social Video Stream (MP4)', 'video', 'video/mp4');
  }

  for (const m of html.matchAll(/https?:\/\/[^\s"'<>\\]+\.(?:mp4|webm|mp3|m4a)(?:\?[^\s"'<>\\]*)?/gi)) {
    const u = decodeHtml(m[0]);
    const isAudio = /\.(mp3|m4a)/i.test(u);
    pushCandidate(u, isAudio ? 'Detected Audio File' : 'Detected MP4 Video', isAudio ? 'audio' : 'video', isAudio ? 'audio/mpeg' : 'video/mp4');
  }

  const detectedStreams: BrowserDetectedStream[] = [];
  for (const cand of rawStreamCandidates.slice(0, 8)) {
    const check = await validateSafeRemoteUrl(cand.url).catch(() => ({ safe: false }));
    if (check.safe) {
      detectedStreams.push(cand);
    }
  }

  const links: BrowserPageLink[] = [];
  const seenLinks = new Set<string>();
  for (const m of html.matchAll(/<a[^>]+href=["']([^"'#][^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    if (links.length >= 24) break;
    try {
      const abs = new URL(decodeHtml(m[1]), currentUrl).toString();
      if (!/^https?:\/\//i.test(abs) || seenLinks.has(abs)) continue;
      const text = decodeHtml(m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
      if (!text || text.length < 3) continue;
      seenLinks.add(abs);
      links.push({ title: text.slice(0, 90), url: abs });
    } catch {
      // Skip invalid anchor
    }
  }

  return {
    finalUrl: currentUrl,
    hostname: finalParsed.hostname,
    title,
    description,
    thumbnailUrl,
    embedUrl,
    isDirectMedia: false,
    detectedStreams,
    links,
  };
}
