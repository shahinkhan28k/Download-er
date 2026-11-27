const STORAGE_KEY = 'flashdown_api_base_url';
const LEGACY_STALE_HOSTS = [
  'download-er-com.onrender.com',
  'ais-pre-jgknkkj6zrdakx7unylmg6-156055627403.asia-east1.run.app',
  'ais-dev-jgknkkj6zrdakx7unylmg6-156055627403.asia-east1.run.app',
  'ais-pre-nu2pqgc6kwdbykygmteymf-164353226431.asia-east1.run.app',
  'ais-dev-nu2pqgc6kwdbykygmteymf-164353226431.asia-east1.run.app',
];

const ENV_API_BASE = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

export const DEFAULT_REMOTE_API_BASE = ENV_API_BASE;

export function isEphemeralPreviewHost(url: string): boolean {
  const lower = url.trim().toLowerCase();
  return (
    LEGACY_STALE_HOSTS.some((host) => lower.includes(host)) ||
    /^https?:\/\/ais-(dev|pre)-[a-z0-9-]+(\.[a-z0-9-]+)?\.run\.app/i.test(lower)
  );
}

export function isLegacyStaleHost(url: string): boolean {
  const lower = url.trim().toLowerCase();
  return LEGACY_STALE_HOSTS.some((host) => lower.includes(host));
}

export function isNativeCapacitorApp(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } })
    .Capacitor;
  return Boolean(cap?.isNativePlatform?.());
}

export function getApiBaseUrl(): string {
  if (typeof window === 'undefined') return ENV_API_BASE;

  if (!isNativeCapacitorApp()) {
    // On Web / Cloud Run, use VITE_API_BASE_URL only if explicitly set to a non-stale host;
    // otherwise use relative same-origin (/api/*) so any deployed domain works automatically.
    if (ENV_API_BASE && !isLegacyStaleHost(ENV_API_BASE) && !isEphemeralPreviewHost(ENV_API_BASE)) {
      return ENV_API_BASE;
    }
    return '';
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && /^https?:\/\/.+/i.test(saved.trim())) {
      const cleaned = saved.trim().replace(/\/+$/, '');
      if (isLegacyStaleHost(cleaned)) {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        return cleaned;
      }
    }
  } catch {
    // Ignore storage read errors in restricted WebViews
  }

  if (ENV_API_BASE && !isLegacyStaleHost(ENV_API_BASE)) {
    return ENV_API_BASE;
  }
  return '';
}

export function getCanonicalAppOrigin(): string {
  if (typeof window === 'undefined') return ENV_API_BASE;
  if (isNativeCapacitorApp()) {
    return getApiBaseUrl();
  }
  return getApiBaseUrl() || window.location.origin;
}

export function setCustomApiBaseUrl(url: string): void {
  if (typeof window === 'undefined') return;
  const cleaned = url.trim().replace(/\/+$/, '');
  if (!cleaned) {
    window.localStorage.removeItem(STORAGE_KEY);
    return;
  }
  if (isNativeCapacitorApp() && isLegacyStaleHost(cleaned)) {
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, cleaned);
}

export function resolveApiUrl(path: string, overrideBase?: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const base =
    overrideBase !== undefined
      ? overrideBase.trim().replace(/\/+$/, '')
      : getApiBaseUrl();
  return base ? `${base}${normalizedPath}` : normalizedPath;
}
