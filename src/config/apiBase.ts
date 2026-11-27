const STORAGE_KEY = 'flashdown_api_base_url';
const LEGACY_STALE_HOSTS = [
  'ais-pre-jgknkkj6zrdakx7unylmg6-156055627403.asia-east1.run.app',
  'ais-dev-jgknkkj6zrdakx7unylmg6-156055627403.asia-east1.run.app',
  'ais-pre-nu2pqgc6kwdbykygmteymf-164353226431.asia-east1.run.app',
  'ais-dev-nu2pqgc6kwdbykygmteymf-164353226431.asia-east1.run.app',
];

export const DEFAULT_REMOTE_API_BASE =
  import.meta.env.VITE_API_BASE_URL ||
  'https://download-er-com.onrender.com';

export function isEphemeralPreviewHost(url: string): boolean {
  const lower = url.trim().toLowerCase();
  return (
    LEGACY_STALE_HOSTS.some((host) => lower.includes(host)) ||
    /^https?:\/\/ais-(dev|pre)-[a-z0-9-]+\.run\.app/i.test(lower)
  );
}

export function isNativeCapacitorApp(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } })
    .Capacitor;
  return Boolean(cap?.isNativePlatform?.());
}

export function getApiBaseUrl(): string {
  if (typeof window === 'undefined') return '';
  if (!isNativeCapacitorApp()) return '';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && /^https?:\/\/.+/i.test(saved.trim())) {
      const cleaned = saved.trim().replace(/\/+$/, '');
      if (isEphemeralPreviewHost(cleaned)) {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        return cleaned;
      }
    }
  } catch {
    // Ignore storage read errors in restricted WebViews
  }
  return DEFAULT_REMOTE_API_BASE.replace(/\/+$/, '');
}

export function setCustomApiBaseUrl(url: string): void {
  if (typeof window === 'undefined') return;
  const cleaned = url.trim().replace(/\/+$/, '');
  if (!cleaned) {
    window.localStorage.removeItem(STORAGE_KEY);
    return;
  }
  if (isNativeCapacitorApp() && isEphemeralPreviewHost(cleaned)) {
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
