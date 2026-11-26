import { getApiBaseUrl, isNativeCapacitorApp, resolveApiUrl } from '../config/apiBase';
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
}

export interface SocialAuthSessionResponse {
  sessionToken: string;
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

let socialSessionTokenGetter: () => string | null = () => null;

export function setSocialSessionTokenGetter(getter: () => string | null): void {
  socialSessionTokenGetter = getter;
}

function getSocialSessionHeaders(): Record<string, string> {
  const token = socialSessionTokenGetter();
  return token ? { 'X-Social-Session': token } : {};
}

export function getLinkedWebsiteOrigin(): string {
  if (typeof window === 'undefined') return '';
  if (isNativeCapacitorApp()) {
    return getApiBaseUrl();
  }
  return window.location.origin;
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

async function fetchWithRetry<T>(
  url: string,
  options: RequestInit = {},
  retries = 2
): Promise<T> {
  const resolvedUrl = resolveApiUrl(url);
  let lastError: Error | null = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const resp = await fetch(resolvedUrl, options);
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        throw new Error((data as { error?: string }).error || `Request failed (${resp.status})`);
      }
      return data as T;
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      const rawMessage = err instanceof Error ? err.message : 'Network request failed.';
      const isNetworkFailure =
        err instanceof TypeError ||
        /failed to fetch|networkerror|load failed|err_connection|err_name_not_resolved/i.test(
          rawMessage
        );
      lastError = isNetworkFailure
        ? new Error(
            'Unable to connect to the FlashDown inspection server. Please check your internet connection or verify the API endpoint in Settings.'
          )
        : err instanceof Error
          ? err
          : new Error(rawMessage);
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 300 * Math.pow(2, attempt)));
      }
    }
  }
  throw lastError || new Error('Request failed.');
}

export async function inspectMediaUrl(
  url: string,
  signal?: AbortSignal
): Promise<ProviderInspectResult> {
  return fetchWithRetry<ProviderInspectResult>('/api/media/inspect', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...getSocialSessionHeaders(),
    },
    body: JSON.stringify({ url }),
    signal,
  });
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
  return fetchWithRetry(`/api/youtube/search?${params.toString()}`, { signal }, 1);
}

export async function getApiHealth(): Promise<{
  status: string;
  timestamp: string;
  providers: Array<{ id: string; name: string; configured: boolean }>;
}> {
  return fetchWithRetry('/api/health', {}, 1);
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

export async function getSocialAuthSession(): Promise<SocialAuthSessionResponse> {
  return fetchWithRetry<SocialAuthSessionResponse>(
    '/api/social-auth/session',
    {
      credentials: 'include',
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
