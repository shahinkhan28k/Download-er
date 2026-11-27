import {
  DEFAULT_REMOTE_API_BASE,
  getApiBaseUrl,
  getCanonicalAppOrigin,
  isNativeCapacitorApp,
  resolveApiUrl,
} from '../config/apiBase';
import type { PlatformId, ProviderInspectResult, YouTubeSearchItem } from '../types/media';

export type SocialProviderId =
  | 'facebook'
  | 'youtube'
  | 'twitter'
  | 'instagram'
  | 'tiktok'
  | 'soundcloud';

export interface SocialAccountConnection {
  provider: SocialProviderId;
  displayName: string;
  username?: string;
  avatarUrl?: string;
  connectedAt: number;
}

export interface SocialProviderMeta {
  id: SocialProviderId;
  name: string;
  configured: boolean;
  requiredEnvVars: string[];
  developerPortalUrl: string;
  scopesLabel: string;
  callbackUrl?: string;
  consoleSettingName?: string;
}

export interface SocialAuthSessionResponse {
  sessionToken: string;
  linkedOrigin?: string;
  providers: SocialProviderMeta[];
  connections: Partial<Record<SocialProviderId, SocialAccountConnection>>;
}

export interface SocialAuthUrlResponse {
  configured: boolean;
  authUrl?: string;
  callbackUrl: string;
  requiredEnvVars: string[];
  developerPortalUrl: string;
  sessionToken: string;
}

export interface ApiHealthResponse {
  status: string;
  timestamp: string;
  canonicalOrigin?: string;
  firebase?: {
    projectId: string;
    authDomain: string;
  };
  providers: Array<{ id: string; name: string; configured: boolean }>;
  socialOAuth?: {
    configuredCount: number;
    totalCount: number;
    providers: Array<{
      id: SocialProviderId;
      name: string;
      configured: boolean;
      callbackUrl?: string;
      requiredEnvVars: string[];
      developerPortalUrl: string;
      consoleSettingName?: string;
    }>;
  };
}

let socialSessionTokenGetter: () => string | null = () => null;

export function setSocialSessionTokenGetter(getter: () => string | null): void {
  socialSessionTokenGetter = getter;
}

function getSocialSessionHeaders(): Record<string, string> {
  const token = socialSessionTokenGetter();
  return token ? { 'X-Social-Session': token } : {};
}

export function getLinkedWebsiteOrigin(): string {
  return getCanonicalAppOrigin();
}

export function isSocialOAuthPlatform(platform: PlatformId): platform is SocialProviderId {
  return (
    platform === 'facebook' ||
    platform === 'youtube' ||
    platform === 'twitter' ||
    platform === 'instagram' ||
    platform === 'tiktok' ||
    platform === 'soundcloud'
  );
}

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

const RETRY_DELAYS_MS = [1200, 2500, 4000];

function buildAttemptSignal(callerSignal?: AbortSignal | null, timeoutMs = 20000): {
  signal: AbortSignal;
  cleanup: () => void;
} {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(new Error('Request timed out.')), timeoutMs);
  const onCallerAbort = () => controller.abort(callerSignal?.reason);

  if (callerSignal) {
    if (callerSignal.aborted) {
      controller.abort(callerSignal.reason);
    } else {
      callerSignal.addEventListener('abort', onCallerAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      globalThis.clearTimeout(timer);
      if (callerSignal) {
        callerSignal.removeEventListener('abort', onCallerAbort);
      }
    },
  };
}

async function fetchWithRetry<T>(
  url: string,
  options: RequestInit = {},
  retries = 2,
  onRetryStatus?: (message: string) => void
): Promise<T> {
  const primaryBase = getApiBaseUrl();
  const fallbackBase = DEFAULT_REMOTE_API_BASE.trim().replace(/\/+$/, '');
  const canUseFallbackBase =
    isNativeCapacitorApp() &&
    Boolean(fallbackBase) &&
    Boolean(primaryBase) &&
    primaryBase !== fallbackBase;

  if (isNativeCapacitorApp() && !primaryBase && !fallbackBase) {
    throw new Error(
      'No production backend URL is configured for Android App Mode. Set your live Cloud Run HTTPS URL in Settings or Admin Console.'
    );
  }

  let lastError: Error | null = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const useFallback = canUseFallbackBase && attempt === retries;
    const resolvedUrl = useFallback
      ? resolveApiUrl(url, fallbackBase)
      : resolveApiUrl(url);

    const { signal: attemptSignal, cleanup } = buildAttemptSignal(options.signal, 20000);
    try {
      const resp = await fetch(resolvedUrl, { ...options, signal: attemptSignal });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        if ((resp.status === 502 || resp.status === 503 || resp.status === 504) && attempt < retries) {
          throw new TypeError(`Server waking up (HTTP ${resp.status})`);
        }
        throw new Error((data as { error?: string }).error || `Request failed (${resp.status})`);
      }
      return data as T;
    } catch (err) {
      if (options.signal?.aborted) {
        throw err instanceof Error ? err : new DOMException('Aborted', 'AbortError');
      }
      const rawMessage = err instanceof Error ? err.message : 'Network request failed.';
      const isTimeoutOrNetwork =
        err instanceof TypeError ||
        (err instanceof DOMException && err.name === 'AbortError') ||
        /failed to fetch|networkerror|load failed|timed out|waking up|err_connection|err_name_not_resolved/i.test(
          rawMessage
        );
      lastError = isTimeoutOrNetwork
        ? new Error(
            'Unable to connect to the FlashDown inspection server. Please check your internet connection or verify the API endpoint in Settings.'
          )
        : err instanceof Error
          ? err
          : new Error(rawMessage);
      if (attempt < retries && isTimeoutOrNetwork) {
        onRetryStatus?.(
          `Connecting to FlashDown server (${attempt + 2}/${retries + 1})...`
        );
        const delayMs = RETRY_DELAYS_MS[Math.min(attempt, RETRY_DELAYS_MS.length - 1)];
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      if (!isTimeoutOrNetwork) {
        throw lastError;
      }
    } finally {
      cleanup();
    }
  }
  throw lastError || new Error('Request failed.');
}

export async function inspectMediaUrl(
  url: string,
  signal?: AbortSignal,
  capturedStreamUrls?: string[],
  onRetryStatus?: (message: string) => void
): Promise<ProviderInspectResult> {
  return fetchWithRetry<ProviderInspectResult>(
    '/api/media/inspect',
    {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...getSocialSessionHeaders(),
      },
      body: JSON.stringify(
        capturedStreamUrls && capturedStreamUrls.length > 0
          ? { url, capturedStreamUrls }
          : { url }
      ),
      signal,
    },
    3,
    onRetryStatus
  );
}

export async function inspectBrowserPage(
  url: string,
  signal?: AbortSignal
): Promise<BrowserPageInspectResult> {
  return fetchWithRetry<BrowserPageInspectResult>(
    '/api/browser/inspect-page',
    {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
      signal,
    },
    2
  );
}

export async function searchYouTubeOfficial(
  query: string,
  signal?: AbortSignal
): Promise<{
  configured: boolean;
  items: YouTubeSearchItem[];
  setupMessage?: string;
}> {
  const params = new URLSearchParams({ q: query });
  return fetchWithRetry(`/api/youtube/search?${params.toString()}`, { signal }, 2);
}

export async function getApiHealth(): Promise<ApiHealthResponse> {
  return fetchWithRetry<ApiHealthResponse>('/api/health', { cache: 'no-store' }, 2);
}

export async function getAdminOverview(idToken: string) {
  return fetchWithRetry<{
    adminEmail: string;
    telemetry: {
      uptimeSeconds: number;
      activeSessions: number;
      totalInspections: number;
      totalStreams: number;
      totalBytesServed: number;
      platformBreakdown: Record<string, number>;
      recentErrors: Array<{
        id: string;
        timestamp: string;
        route: string;
        code: string;
        message: string;
      }>;
    };
    providers: Array<{ id: string; name: string; configured: boolean }>;
    config: {
      maintenanceMode: boolean;
      rateLimitPerMinute: number;
      maxFileSizeMb: number;
      liveHostingUrl?: string;
    };
  }>('/api/admin/overview', {
    headers: { Authorization: `Bearer ${idToken}` },
  }, 0);
}

export async function updateAdminConfig(
  idToken: string,
  payload: {
    maintenanceMode?: boolean;
    rateLimitPerMinute?: number;
    maxFileSizeMb?: number;
    liveHostingUrl?: string;
  }
) {
  return fetchWithRetry<{
    updatedBy: string;
    config: {
      maintenanceMode: boolean;
      rateLimitPerMinute: number;
      maxFileSizeMb: number;
      liveHostingUrl?: string;
    };
  }>('/api/admin/config', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(payload),
  }, 0);
}

export interface AndroidArtifactMeta {
  filename: string;
  format: 'APK' | 'AAB';
  label: string;
  description: string;
  available: boolean;
  sizeBytes: number;
  sha256: string | null;
  updatedAt?: number | null;
  downloadUrl: string;
}

export interface AndroidArtifactsResponse {
  packageId: string;
  appName: string;
  versionName: string;
  versionCode: number;
  minSdk: number;
  targetSdk: number;
  artifacts: AndroidArtifactMeta[];
}

export async function getAndroidArtifacts(): Promise<AndroidArtifactsResponse> {
  return fetchWithRetry<AndroidArtifactsResponse>(
    '/api/android/artifacts',
    { cache: 'no-store' },
    1
  );
}

export async function getSocialAuthSession(
  appOrigin?: string
): Promise<SocialAuthSessionResponse> {
  const params = new URLSearchParams();
  if (appOrigin) {
    params.set('origin', appOrigin);
  }
  const qs = params.toString();
  return fetchWithRetry<SocialAuthSessionResponse>(
    `/api/social-auth/session${qs ? `?${qs}` : ''}`,
    {
      credentials: 'include',
      cache: 'no-store',
      headers: {
        ...getSocialSessionHeaders(),
      },
    },
    1
  );
}

export async function getSocialAuthUrl(
  provider: SocialProviderId,
  appOrigin: string
): Promise<SocialAuthUrlResponse> {
  const params = new URLSearchParams();
  if (appOrigin) {
    params.set('origin', appOrigin);
  }
  const qs = params.toString();
  return fetchWithRetry<SocialAuthUrlResponse>(
    `/api/social-auth/${provider}/url${qs ? `?${qs}` : ''}`,
    {
      credentials: 'include',
      headers: {
        ...getSocialSessionHeaders(),
      },
    },
    0
  );
}

export async function disconnectSocialAccount(provider: SocialProviderId): Promise<{
  sessionToken: string;
  connections: Partial<Record<SocialProviderId, SocialAccountConnection>>;
}> {
  return fetchWithRetry(
    `/api/social-auth/${provider}`,
    {
      method: 'DELETE',
      credentials: 'include',
      headers: {
        'X-Requested-With': 'XMLHttpRequest',
        ...getSocialSessionHeaders(),
      },
    },
    0
  );
}
