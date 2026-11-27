import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import firebaseConfig from '../../firebase-applet-config.json';
import { getApiBaseUrl, getCanonicalAppOrigin } from '../config/apiBase';
import {
  disconnectSocialAccount,
  getApiHealth,
  getLinkedWebsiteOrigin,
  getSocialAuthSession,
  getSocialAuthUrl,
  setSocialSessionTokenGetter,
  type SocialAccountConnection,
  type SocialProviderId,
  type SocialProviderMeta,
} from '../services/apiClient';

export interface SocialOAuthSetupGuide {
  provider: SocialProviderId;
  providerName: string;
  callbackUrl: string;
  requiredEnvVars: string[];
  developerPortalUrl: string;
  consoleSettingName: string;
}

export type BackendHealthStatus = 'checking' | 'online' | 'offline';

interface SocialAuthContextValue {
  providers: SocialProviderMeta[];
  connections: Partial<Record<SocialProviderId, SocialAccountConnection>>;
  loading: boolean;
  connectingProvider: SocialProviderId | null;
  error: string | null;
  backendStatus: BackendHealthStatus;
  backendError: string | null;
  setupGuide: SocialOAuthSetupGuide | null;
  linkedOrigin: string;
  firebaseAuthDomain: string;
  connectSocial: (provider: SocialProviderId) => Promise<void>;
  openSetupGuide: (provider: SocialProviderId) => void;
  disconnectSocial: (provider: SocialProviderId) => Promise<void>;
  refreshSocialSession: () => Promise<void>;
  clearError: () => void;
  clearSetupGuide: () => void;
}

const DEFAULT_PROVIDERS: SocialProviderMeta[] = [
  {
    id: 'facebook',
    name: 'Facebook',
    configured: false,
    requiredEnvVars: ['FACEBOOK_APP_ID', 'FACEBOOK_APP_SECRET'],
    developerPortalUrl: 'https://developers.facebook.com/apps/',
    scopesLabel: 'public_profile, user_videos',
    consoleSettingName: 'Facebook Login → Settings → Valid OAuth Redirect URIs',
  },
  {
    id: 'youtube',
    name: 'YouTube (Google)',
    configured: false,
    requiredEnvVars: ['GOOGLE_OAUTH_CLIENT_ID', 'GOOGLE_OAUTH_CLIENT_SECRET'],
    developerPortalUrl: 'https://console.cloud.google.com/apis/credentials',
    scopesLabel: 'youtube.readonly, userinfo.profile',
    consoleSettingName: 'Google Cloud Credentials → OAuth 2.0 Client → Authorized redirect URIs',
  },
  {
    id: 'twitter',
    name: 'Twitter / X',
    configured: false,
    requiredEnvVars: ['TWITTER_CLIENT_ID', 'TWITTER_CLIENT_SECRET'],
    developerPortalUrl: 'https://developer.x.com/en/portal/dashboard',
    scopesLabel: 'tweet.read, users.read',
    consoleSettingName: 'X Developer Portal → User authentication settings → Callback URI / Redirect URL',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    configured: false,
    requiredEnvVars: ['INSTAGRAM_APP_ID', 'INSTAGRAM_APP_SECRET'],
    developerPortalUrl: 'https://developers.facebook.com/apps/',
    scopesLabel: 'instagram_business_basic',
    consoleSettingName: 'Meta App → Instagram API with Instagram Login → OAuth Redirect URIs',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    configured: false,
    requiredEnvVars: ['TIKTOK_CLIENT_KEY', 'TIKTOK_CLIENT_SECRET'],
    developerPortalUrl: 'https://developers.tiktok.com/apps/',
    scopesLabel: 'user.info.basic, video.list',
    consoleSettingName: 'TikTok Developer Portal → Login Kit → Redirect URI',
  },
  {
    id: 'soundcloud',
    name: 'SoundCloud',
    configured: false,
    requiredEnvVars: ['SOUNDCLOUD_CLIENT_ID', 'SOUNDCLOUD_CLIENT_SECRET'],
    developerPortalUrl: 'https://soundcloud.com/you/apps',
    scopesLabel: 'non-expiring',
    consoleSettingName: 'SoundCloud Apps → Redirect URI for Authentication',
  },
];

function isTrustedOAuthMessageOrigin(origin: string, knownCanonicalOrigin?: string): boolean {
  if (!origin) return false;
  if (typeof window !== 'undefined' && origin === window.location.origin) {
    return true;
  }
  const configuredApiBase = getApiBaseUrl();
  if (configuredApiBase && origin === configuredApiBase) {
    return true;
  }
  if (knownCanonicalOrigin && origin === knownCanonicalOrigin) {
    return true;
  }
  return /^(https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.run\.app|https:\/\/[a-z0-9-]+\.(web\.app|firebaseapp\.com)|https:\/\/[a-z0-9-]+\.onrender\.com|https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/i.test(
    origin
  );
}

function buildDynamicCallbackUrl(provider: SocialProviderId, origin: string): string {
  const cleanOrigin = origin.trim().replace(/\/+$/, '');
  return cleanOrigin
    ? `${cleanOrigin}/api/social-auth/${provider}/callback`
    : `/api/social-auth/${provider}/callback`;
}

const SocialAuthContext = createContext<SocialAuthContextValue | null>(null);

export const SocialAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Keep opaque session token strictly in memory (never localStorage/sessionStorage)
  const sessionTokenRef = useRef<string | null>(null);
  const popupTimerRef = useRef<number | null>(null);

  const [providers, setProviders] = useState<SocialProviderMeta[]>(DEFAULT_PROVIDERS);
  const [connections, setConnections] = useState<
    Partial<Record<SocialProviderId, SocialAccountConnection>>
  >({});
  const [loading, setLoading] = useState(true);
  const [connectingProvider, setConnectingProvider] = useState<SocialProviderId | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [backendStatus, setBackendStatus] = useState<BackendHealthStatus>('checking');
  const [backendError, setBackendError] = useState<string | null>(null);
  const [linkedOrigin, setLinkedOrigin] = useState<string>(() => getLinkedWebsiteOrigin());
  const [firebaseAuthDomain, setFirebaseAuthDomain] = useState<string>(
    firebaseConfig.authDomain || ''
  );
  const [setupGuide, setSetupGuide] = useState<SocialOAuthSetupGuide | null>(null);

  const refreshSocialSession = useCallback(async () => {
    setSocialSessionTokenGetter(() => sessionTokenRef.current);
    setBackendStatus('checking');
    const clientOrigin = getCanonicalAppOrigin();

    try {
      const [health, session] = await Promise.all([
        getApiHealth(),
        getSocialAuthSession(clientOrigin),
      ]);

      if (session.sessionToken) {
        sessionTokenRef.current = session.sessionToken;
      }

      const resolvedOrigin =
        session.linkedOrigin || health.canonicalOrigin || clientOrigin || '';
      if (resolvedOrigin) {
        setLinkedOrigin(resolvedOrigin);
      }
      if (health.firebase?.authDomain) {
        setFirebaseAuthDomain(health.firebase.authDomain);
      }

      if (Array.isArray(session.providers) && session.providers.length > 0) {
        setProviders(
          session.providers.map((p) => ({
            ...p,
            callbackUrl: p.callbackUrl || buildDynamicCallbackUrl(p.id, resolvedOrigin),
          }))
        );
      }
      setConnections(session.connections || {});
      setBackendStatus('online');
      setBackendError(null);
      setError(null);
    } catch (err) {
      setBackendStatus('offline');
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to connect to the FlashDown inspection server.';
      setBackendError(msg);
      if (clientOrigin) {
        setLinkedOrigin(clientOrigin);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSocialSession();
  }, [refreshSocialSession]);

  useEffect(() => {
    const clearPopupTimer = () => {
      if (popupTimerRef.current !== null) {
        window.clearInterval(popupTimerRef.current);
        popupTimerRef.current = null;
      }
    };

    const handleMessage = (event: MessageEvent) => {
      if (!isTrustedOAuthMessageOrigin(event.origin, linkedOrigin)) return;
      const payload = event.data as
        | {
            type?: string;
            provider?: SocialProviderId;
            success?: boolean;
            error?: string;
            sessionToken?: string;
            connection?: SocialAccountConnection;
            connections?: Partial<Record<SocialProviderId, SocialAccountConnection>>;
          }
        | undefined;
      if (!payload || payload.type !== 'FLASHDOWN_SOCIAL_AUTH') return;

      clearPopupTimer();
      setConnectingProvider(null);

      if (payload.sessionToken) {
        sessionTokenRef.current = payload.sessionToken;
      }

      if (payload.success) {
        setError(null);
        setSetupGuide(null);
        if (payload.connections) {
          setConnections(payload.connections);
        } else if (payload.connection && payload.provider) {
          const providerId = payload.provider;
          const conn = payload.connection;
          setConnections((prev) => ({ ...prev, [providerId]: conn }));
        } else {
          void refreshSocialSession();
        }
      } else {
        setError(payload.error || 'Social account sign-in was not completed.');
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      clearPopupTimer();
    };
  }, [linkedOrigin, refreshSocialSession]);

  const openSetupGuide = useCallback(
    (provider: SocialProviderId) => {
      const meta =
        providers.find((p) => p.id === provider) ||
        DEFAULT_PROVIDERS.find((p) => p.id === provider)!;
      const activeOrigin = linkedOrigin || getCanonicalAppOrigin();
      setSetupGuide({
        provider,
        providerName: meta.name,
        callbackUrl: meta.callbackUrl || buildDynamicCallbackUrl(provider, activeOrigin),
        requiredEnvVars: meta.requiredEnvVars,
        developerPortalUrl: meta.developerPortalUrl,
        consoleSettingName:
          meta.consoleSettingName || 'OAuth Redirect URI / Callback URL',
      });
    },
    [linkedOrigin, providers]
  );

  const connectSocial = useCallback(
    async (provider: SocialProviderId) => {
      setError(null);
      setSetupGuide(null);

      const meta = providers.find((p) => p.id === provider);
      if (meta && !meta.configured) {
        openSetupGuide(provider);
        return;
      }

      setConnectingProvider(provider);

      try {
        const originToUse = linkedOrigin || getCanonicalAppOrigin();
        const res = await getSocialAuthUrl(provider, originToUse);
        if (res.sessionToken) {
          sessionTokenRef.current = res.sessionToken;
        }

        if (!res.configured || !res.authUrl) {
          setConnectingProvider(null);
          openSetupGuide(provider);
          return;
        }

        const popup = window.open(
          res.authUrl,
          'flashdown_social_oauth',
          'width=560,height=680,resizable=yes,scrollbars=yes'
        );

        if (!popup) {
          setConnectingProvider(null);
          setError('Popup window was blocked by your browser. Please allow popups and try again.');
          return;
        }

        if (popupTimerRef.current !== null) {
          window.clearInterval(popupTimerRef.current);
        }
        popupTimerRef.current = window.setInterval(() => {
          if (popup.closed) {
            if (popupTimerRef.current !== null) {
              window.clearInterval(popupTimerRef.current);
              popupTimerRef.current = null;
            }
            setConnectingProvider(null);
            void refreshSocialSession();
          }
        }, 600);
      } catch (err) {
        setConnectingProvider(null);
        setError(err instanceof Error ? err.message : 'Unable to start social login.');
      }
    },
    [linkedOrigin, openSetupGuide, providers, refreshSocialSession]
  );

  const disconnectSocial = useCallback(async (provider: SocialProviderId) => {
    setError(null);
    try {
      const res = await disconnectSocialAccount(provider);
      if (res.sessionToken) {
        sessionTokenRef.current = res.sessionToken;
      }
      setConnections(res.connections || {});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to disconnect account.');
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);
  const clearSetupGuide = useCallback(() => setSetupGuide(null), []);

  return (
    <SocialAuthContext.Provider
      value={{
        providers,
        connections,
        loading,
        connectingProvider,
        error,
        backendStatus,
        backendError,
        setupGuide,
        linkedOrigin,
        firebaseAuthDomain,
        connectSocial,
        openSetupGuide,
        disconnectSocial,
        refreshSocialSession,
        clearError,
        clearSetupGuide,
      }}
    >
      {children}
    </SocialAuthContext.Provider>
  );
};

export function useSocialAuth(): SocialAuthContextValue {
  const ctx = useContext(SocialAuthContext);
  if (!ctx) {
    throw new Error('useSocialAuth must be used inside SocialAuthProvider');
  }
  return ctx;
}
