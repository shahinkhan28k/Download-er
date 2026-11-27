import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ClipboardPaste,
  Download,
  ExternalLink,
  Film,
  Globe,
  Home,
  Loader2,
  Play,
  RotateCw,
  Search,
  Smartphone,
} from 'lucide-react';
import { PlatformIcon } from './PlatformIcon';
import {
  openNativeMiniBrowser,
  supportsNativeMiniBrowser,
} from '../native/miniBrowserBridge';
import { extractUrlFromSharedText } from '../providers/platformRegistry';
import {
  inspectBrowserPage,
  inspectMediaUrl,
  searchYouTubeOfficial,
  type BrowserPageInspectResult,
} from '../services/apiClient';
import { resolveApiUrl } from '../config/apiBase';
import type { PlatformId, ProviderInspectResult, YouTubeSearchItem } from '../types/media';

interface MiniBrowserPanelProps {
  initialUrl?: string;
  onInspectResult: (result: ProviderInspectResult) => void;
}

interface SpeedDialSite {
  id: string;
  name: string;
  subtitle: string;
  url: string;
  platform: PlatformId;
}

const SPEED_DIAL_SITES: SpeedDialSite[] = [
  {
    id: 'facebook',
    name: 'Facebook',
    subtitle: 'Browse Reels & Watch',
    url: 'https://m.facebook.com',
    platform: 'facebook',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    subtitle: 'Browse & Play Videos',
    url: 'https://m.youtube.com',
    platform: 'youtube',
  },
  {
    id: 'twitter',
    name: 'Twitter / X',
    subtitle: 'Browse X Video Posts',
    url: 'https://x.com',
    platform: 'twitter',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    subtitle: 'Browse Reels & Clips',
    url: 'https://www.instagram.com',
    platform: 'instagram',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    subtitle: 'Browse Short Videos',
    url: 'https://www.tiktok.com',
    platform: 'tiktok',
  },
  {
    id: 'soundcloud',
    name: 'SoundCloud',
    subtitle: 'Browse Audio & Tracks',
    url: 'https://soundcloud.com',
    platform: 'soundcloud',
  },
  {
    id: 'dailymotion',
    name: 'Dailymotion',
    subtitle: 'Watch & Play Channels',
    url: 'https://www.dailymotion.com',
    platform: 'dailymotion',
  },
  {
    id: 'sample',
    name: 'Sample HD Clip',
    subtitle: 'Instant MP4 Test',
    url: '/api/samples/tokyo-rain-720p.mp4',
    platform: 'direct',
  },
];

function normalizeBrowserInput(raw: string): { kind: 'url' | 'search'; value: string } {
  const trimmed = raw.trim();
  const extracted = extractUrlFromSharedText(trimmed);
  if (extracted) {
    return { kind: 'url', value: extracted };
  }
  if (trimmed.startsWith('/api/samples/')) {
    return { kind: 'url', value: trimmed };
  }
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+([/:?#].*)?$/i.test(trimmed) && !/\s/.test(trimmed)) {
    return { kind: 'url', value: `https://${trimmed}` };
  }
  return { kind: 'search', value: trimmed };
}

export const MiniBrowserPanel: React.FC<MiniBrowserPanelProps> = ({
  initialUrl,
  onInspectResult,
}) => {
  const isNative = supportsNativeMiniBrowser();
  const [addressInput, setAddressInput] = useState(initialUrl || '');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [inspecting, setInspecting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pageResult, setPageResult] = useState<BrowserPageInspectResult | null>(null);
  const [searchItems, setSearchItems] = useState<YouTubeSearchItem[]>([]);
  const [activeStreamUrl, setActiveStreamUrl] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const lastInitialRef = useRef<string | undefined>(undefined);

  const currentUrl = historyIdx >= 0 ? history[historyIdx] : '';

  const inspectPageOrMedia = useCallback(
    async (targetUrl: string, capturedStreamUrls?: string[]) => {
      setInspecting(true);
      setErrorMsg(null);
      setStatusMessage('Inspecting video & download options...');
      try {
        const res = await inspectMediaUrl(
          targetUrl,
          undefined,
          capturedStreamUrls,
          (msg) => setStatusMessage(msg)
        );
        onInspectResult(res);
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : 'Unable to inspect this URL for downloads.'
        );
      } finally {
        setInspecting(false);
        setStatusMessage(null);
      }
    },
    [onInspectResult]
  );

  const launchNativeWebView = useCallback(
    async (targetUrl: string) => {
      setErrorMsg(null);
      setStatusMessage('Opening interactive Mini Browser...');
      try {
        const res = await openNativeMiniBrowser(targetUrl);
        if (res.action === 'inspect' && res.pageUrl) {
          setAddressInput(res.pageUrl);
          await inspectPageOrMedia(res.pageUrl, res.detectedMediaUrls);
        } else if (res.pageUrl) {
          setAddressInput(res.pageUrl);
        }
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : 'Unable to launch native browser window.'
        );
      } finally {
        setStatusMessage(null);
      }
    },
    [inspectPageOrMedia]
  );

  const navigateTo = useCallback(
    async (rawInput: string, pushToHistory = true) => {
      const normalized = normalizeBrowserInput(rawInput);
      if (!normalized.value) return;

      setErrorMsg(null);
      setSearchItems([]);
      setActiveStreamUrl(null);

      if (normalized.kind === 'search') {
        setLoading(true);
        setPageResult(null);
        setStatusMessage(`Searching "${normalized.value}"...`);
        try {
          const yt = await searchYouTubeOfficial(normalized.value);
          if (yt.configured && yt.items.length > 0) {
            setSearchItems(yt.items);
          } else {
            const googleUrl = `https://www.google.com/search?q=${encodeURIComponent(normalized.value)}`;
            if (isNative) {
              await launchNativeWebView(googleUrl);
            } else {
              setErrorMsg(
                yt.setupMessage ||
                  'Paste a full video/website link (e.g. https://m.facebook.com) to browse or download.'
              );
            }
          }
        } catch (err) {
          setErrorMsg(err instanceof Error ? err.message : 'Search failed.');
        } finally {
          setLoading(false);
          setStatusMessage(null);
        }
        return;
      }

      const targetUrl = normalized.value;
      setAddressInput(targetUrl);

      if (targetUrl.startsWith('/api/samples/')) {
        await inspectPageOrMedia(targetUrl);
        return;
      }

      if (pushToHistory) {
        setHistory((prev) => {
          const next = [...prev.slice(0, historyIdx + 1), targetUrl];
          setHistoryIdx(next.length - 1);
          return next;
        });
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      setStatusMessage(`Loading ${targetUrl}...`);
      try {
        const info = await inspectBrowserPage(targetUrl, controller.signal);
        if (controller.signal.aborted) return;
        setPageResult(info);
        setAddressInput(info.finalUrl);
        if (info.isDirectMedia && info.detectedStreams[0]) {
          setActiveStreamUrl(info.detectedStreams[0].url);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setErrorMsg(err instanceof Error ? err.message : 'Could not load this page.');
      } finally {
        setLoading(false);
        setStatusMessage(null);
      }
    },
    [historyIdx, inspectPageOrMedia, isNative, launchNativeWebView]
  );

  useEffect(() => {
    if (initialUrl && initialUrl !== lastInitialRef.current) {
      lastInitialRef.current = initialUrl;
      void navigateTo(initialUrl, true);
    }
  }, [initialUrl, navigateTo]);

  const handleBack = () => {
    if (historyIdx > 0) {
      const prevIdx = historyIdx - 1;
      setHistoryIdx(prevIdx);
      void navigateTo(history[prevIdx], false);
    } else {
      setHistoryIdx(-1);
      setPageResult(null);
      setSearchItems([]);
      setAddressInput('');
      setErrorMsg(null);
    }
  };

  const handleForward = () => {
    if (historyIdx >= 0 && historyIdx < history.length - 1) {
      const nextIdx = historyIdx + 1;
      setHistoryIdx(nextIdx);
      void navigateTo(history[nextIdx], false);
    }
  };

  const handleHome = () => {
    setPageResult(null);
    setSearchItems([]);
    setActiveStreamUrl(null);
    setErrorMsg(null);
    setAddressInput('');
  };

  const handlePaste = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (!clip.trim()) {
        setErrorMsg('Clipboard is empty.');
        return;
      }
      const extracted = extractUrlFromSharedText(clip) || clip.trim();
      setAddressInput(extracted);
      void navigateTo(extracted, true);
    } catch {
      setErrorMsg('Clipboard permission denied. Paste the URL in the address bar.');
    }
  };

  const openSpeedDial = (site: SpeedDialSite) => {
    if (site.url.startsWith('/api/samples/')) {
      void inspectPageOrMedia(site.url);
      return;
    }
    if (isNative) {
      void launchNativeWebView(site.url);
      return;
    }
    void navigateTo(site.url, true);
  };

  return (
    <div className="px-4 py-4 max-w-4xl mx-auto w-full space-y-4">
      {/* Mini Browser Toolbar */}
      <div className="rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-2.5 space-y-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleBack}
            disabled={historyIdx < 0 && !pageResult && searchItems.length === 0}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-stone-600 dark:text-[#CCCCCC] hover:bg-stone-100 dark:hover:bg-[#242424] disabled:opacity-35"
            aria-label="Browser Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleForward}
            disabled={historyIdx < 0 || historyIdx >= history.length - 1}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-stone-600 dark:text-[#CCCCCC] hover:bg-stone-100 dark:hover:bg-[#242424] disabled:opacity-35"
            aria-label="Browser Forward"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => (currentUrl ? void navigateTo(currentUrl, false) : handleHome())}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-stone-600 dark:text-[#CCCCCC] hover:bg-stone-100 dark:hover:bg-[#242424]"
            aria-label="Reload Page"
          >
            <RotateCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#FFD21F]' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleHome}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-stone-600 dark:text-[#CCCCCC] hover:bg-stone-100 dark:hover:bg-[#242424]"
            aria-label="Browser Home"
          >
            <Home className="w-4 h-4" />
          </button>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void navigateTo(addressInput, true);
            }}
            className="flex-1 min-w-0 flex items-center gap-1.5 rounded-xl bg-stone-100 dark:bg-[#121212] border border-stone-200 dark:border-[#292929] focus-within:border-[#FFD21F] px-2.5"
          >
            <Globe className="w-4 h-4 text-stone-400 dark:text-[#999999] shrink-0" />
            <input
              type="text"
              value={addressInput}
              onChange={(e) => setAddressInput(e.target.value)}
              placeholder="Paste URL (fb, youtube, x.com) or search..."
              aria-label="Mini browser URL address bar"
              className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm py-2.5 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-[#888888] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => void handlePaste()}
              className="min-h-[36px] min-w-[36px] flex items-center justify-center text-[#B45309] dark:text-[#FFD21F]"
              title="Paste & Go"
              aria-label="Paste URL from clipboard"
            >
              <ClipboardPaste className="w-4 h-4" />
            </button>
          </form>

          <button
            type="button"
            onClick={() => void navigateTo(addressInput, true)}
            disabled={loading || !addressInput.trim()}
            className="min-h-[44px] px-4 rounded-xl bg-[#FFD21F] text-[#121212] text-xs font-bold whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            Go
          </button>
        </div>

        {/* Contextual Browser Actions */}
        {(currentUrl || addressInput.trim()) && (
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-stone-200 dark:border-[#242424]">
            <button
              type="button"
              disabled={inspecting || !(currentUrl || addressInput.trim())}
              onClick={() =>
                void inspectPageOrMedia(
                  currentUrl || normalizeBrowserInput(addressInput).value,
                  pageResult?.detectedStreams.map((s) => s.url)
                )
              }
              className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#FFD21F] text-[#121212] text-xs font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-50"
            >
              {inspecting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>Inspect & Download Video</span>
            </button>

            {isNative && (
              <button
                type="button"
                onClick={() =>
                  void launchNativeWebView(
                    currentUrl || normalizeBrowserInput(addressInput).value || 'https://m.facebook.com'
                  )
                }
                className="min-h-[44px] px-4 rounded-xl border border-[#FFD21F]/60 text-[#B45309] dark:text-[#FFD21F] text-xs font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Smartphone className="w-4 h-4" />
                <span>Open Live WebView</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Live Status / Error Feedback */}
      {statusMessage && (
        <div className="rounded-xl bg-[#FFD21F]/10 border border-[#FFD21F]/30 px-4 py-2.5 text-xs text-stone-800 dark:text-[#FFD21F] flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-xs text-red-600 dark:text-red-300"
        >
          {errorMsg}
        </div>
      )}

      {/* Speed Dial Home View */}
      {!pageResult && searchItems.length === 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-stone-900 dark:text-white">
                FlashDown Mini Browser
              </h2>
              <p className="text-xs text-stone-500 dark:text-[#999999]">
                {isNative
                  ? 'Tap any site below to browse inside the app with automatic video detection and 1-tap download.'
                  : 'Open any platform, paste any webpage URL, or inspect embedded streams right inside FlashDown.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {SPEED_DIAL_SITES.map((site) => (
              <button
                key={site.id}
                type="button"
                onClick={() => openSpeedDial(site)}
                className="rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] hover:border-[#FFD21F]/60 p-4 text-left transition flex flex-col gap-3 min-h-[112px]"
              >
                <PlatformIcon platform={site.platform} className="w-9 h-9" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-stone-900 dark:text-white truncate">
                    {site.name}
                  </p>
                  <p className="text-[11px] text-stone-500 dark:text-[#999999] truncate mt-0.5">
                    {site.subtitle}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search Results inside Mini Browser */}
      {searchItems.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs font-semibold text-stone-500 dark:text-[#999999]">
            Video Search Results
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {searchItems.map((item) => (
              <div
                key={item.videoId}
                className="rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] overflow-hidden flex flex-col"
              >
                {item.thumbnailUrl && (
                  <img
                    src={item.thumbnailUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-video object-cover"
                  />
                )}
                <div className="p-3.5 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-semibold line-clamp-2">{item.title}</p>
                    <p className="text-[11px] text-stone-500 dark:text-[#999999] mt-1">
                      {item.channelTitle}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void navigateTo(item.watchUrl, true)}
                      className="flex-1 min-h-[44px] rounded-xl bg-[#FFD21F] text-[#121212] text-xs font-bold inline-flex items-center justify-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Open in Browser
                    </button>
                    <button
                      type="button"
                      onClick={() => void inspectPageOrMedia(item.watchUrl)}
                      className="min-h-[44px] px-3 rounded-xl border border-stone-300 dark:border-[#292929] text-xs font-semibold inline-flex items-center justify-center gap-1"
                    >
                      <Search className="w-3.5 h-3.5" />
                      Inspect
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Loaded Page Browser Viewport */}
      {pageResult && (
        <div className="space-y-4">
          {/* Page Header Card */}
          <div className="rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-4 space-y-3">
            <div className="flex items-start gap-3">
              {pageResult.thumbnailUrl ? (
                <img
                  src={pageResult.thumbnailUrl}
                  alt={pageResult.title}
                  referrerPolicy="no-referrer"
                  className="w-20 h-14 rounded-xl object-cover shrink-0 border border-stone-200 dark:border-[#292929]"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-[#FFD21F]/15 text-[#FFD21F] flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-stone-900 dark:text-white line-clamp-2">
                  {pageResult.title}
                </h3>
                <p className="text-[11px] text-stone-500 dark:text-[#999999] truncate mt-0.5">
                  {pageResult.hostname} · {pageResult.finalUrl}
                </p>
                {pageResult.description && (
                  <p className="text-xs text-stone-600 dark:text-[#CCCCCC] line-clamp-2 mt-1.5">
                    {pageResult.description}
                  </p>
                )}
              </div>
              <a
                href={pageResult.finalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] min-w-[44px] rounded-xl border border-stone-200 dark:border-[#292929] flex items-center justify-center text-stone-500 dark:text-[#CCCCCC] shrink-0"
                aria-label="Open external browser"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Inline Video / Embed Player */}
          {activeStreamUrl ? (
            <div className="rounded-2xl overflow-hidden border border-[#292929] bg-black aspect-video">
              <video
                src={resolveApiUrl(
                  `/api/media/stream?url=${encodeURIComponent(activeStreamUrl)}&download=0`
                )}
                controls
                playsInline
                className="w-full h-full"
              />
            </div>
          ) : pageResult.embedUrl ? (
            <div className="rounded-2xl overflow-hidden border border-[#292929] bg-black aspect-video">
              <iframe
                src={pageResult.embedUrl}
                title={pageResult.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : null}

          {/* Detected Media Streams on Page */}
          {pageResult.detectedStreams.length > 0 && (
            <div className="rounded-2xl bg-white dark:bg-[#191919] border border-[#FFD21F]/40 p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#B45309] dark:text-[#FFD21F]">
                <Film className="w-4 h-4" />
                <span>
                  {pageResult.detectedStreams.length} Playable / Downloadable Stream(s) Found
                </span>
              </div>
              <div className="space-y-2">
                {pageResult.detectedStreams.map((stream) => (
                  <div
                    key={stream.url}
                    className="rounded-xl bg-stone-50 dark:bg-[#121212] border border-stone-200 dark:border-[#292929] p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{stream.label}</p>
                      <p className="text-[11px] text-stone-500 dark:text-[#999999] truncate">
                        {stream.mimeType} · {stream.url}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setActiveStreamUrl(stream.url)}
                        className="min-h-[40px] px-3 rounded-lg border border-stone-300 dark:border-[#292929] text-xs font-semibold"
                      >
                        Play
                      </button>
                      <button
                        type="button"
                        onClick={() => void inspectPageOrMedia(stream.url)}
                        className="min-h-[40px] px-3 rounded-lg bg-[#FFD21F] text-[#121212] text-xs font-bold"
                      >
                        Download
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Navigable Page Links */}
          {pageResult.links.length > 0 && (
            <div className="rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-4 space-y-2.5">
              <p className="text-xs font-semibold text-stone-500 dark:text-[#999999]">
                Links Found on This Page (Tap to Navigate)
              </p>
              <div className="space-y-1.5 max-h-72 overflow-y-auto">
                {pageResult.links.map((lnk) => (
                  <button
                    key={lnk.url}
                    type="button"
                    onClick={() => void navigateTo(lnk.url, true)}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-stone-50 dark:bg-[#121212] border border-stone-200 dark:border-[#292929] hover:border-[#FFD21F]/60 text-left flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-stone-900 dark:text-white truncate">
                        {lnk.title}
                      </p>
                      <p className="text-[11px] text-stone-500 dark:text-[#888888] truncate">
                        {lnk.url}
                      </p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#FFD21F] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
