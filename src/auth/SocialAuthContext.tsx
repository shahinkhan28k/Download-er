import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { getApiBaseUrl } from '../config/apiBase';
import {
  disconnectSocialAccount,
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
  callbackUrl: string;
  requiredEnvVars: string[];
  developerPortalUrl: string;
}

interface SocialAuthContextValue {
  providers: SocialProviderMeta[];
  connections: Partial<Record<SocialProviderId, SocialAccountConnection>>;
  loading: boolean;
  connectingProvider: SocialProviderId | null;
  error: string | null;
  setupGuide: SocialOAuthSetupGuide | null;
  linkedOrigin: string;
  connectSocial: (provider: SocialProviderId) => Promise<void>;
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
  },
  {
    id: 'youtube',
    name: 'YouTube (Google)',
    configured: false,
    requiredEnvVars: ['GOOGLE_OAUTH_CLIENT_ID', 'GOOGLE_OAUTH_CLIENT_SECRET'],
    developerPortalUrl: 'https://console.cloud.google.com/apis/credentials',
    scopesLabel: 'youtube.readonly, userinfo.profile',
  },
  {
    id: 'twitter',
    name: 'Twitter / X',
    configured: false,
    requiredEnvVars: ['TWITTER_CLIENT_ID', 'TWITTER_CLIENT_SECRET'],
    developerPortalUrl: 'https://developer.x.com/en/portal/dashboard',
    scopesLabel: 'tweet.read, users.read',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    configured: false,
    requiredEnvVars: ['INSTAGRAM_APP_ID', 'INSTAGRAM_APP_SECRET'],
    developerPortalUrl: 'https://developers.facebook.com/apps/',
    scopesLabel: 'instagram_business_basic',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    configured: false,
    requiredEnvVars: ['TIKTOK_CLIENT_KEY', 'TIKTOK_CLIENT_SECRET'],
    developerPortalUrl: 'https://developers.tiktok.com/apps/',
    scopesLabel: 'user.info.basic, video.list',
  },
  {
    id: 'soundcloud',
    name: 'SoundCloud',
    configured: false,
    requiredEnvVars: ['SOUNDCLOUD_CLIENT_ID', 'SOUNDCLOUD_CLIENT_SECRET'],
    developerPortalUrl: 'https://soundcloud.com/you/apps',
    scopesLabel: 'non-expiring',
  },
];

function isTrustedOAuthMessageOrigin(origin: string): boolean {
  if (!origin) return false;
  if (typeof window !== 'undefined' && origin === window.location.origin) {
    return true;
  }
  const configuredApiBase = getApiBaseUrl();
  if (configuredApiBase && origin === configuredApiBase) {
    return true;
  }
  return /^(https:\/\/download-er-com\.onrender\.com|https:\/\/[a-z0-9-]+\.onrender\.com|https:\/\/ais-(dev|pre)-[a-z0-9-]+\.run\.app|https?:\/\/localhost(:\d+)?)$/i.test(
    origin
  );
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
  const [setupGuide, setSetupGuide] = useState<SocialOAuthSetupGuide | null>(null);

  const linkedOrigin = getLinkedWebsiteOrigin();

  const refreshSocialSession = useCallback(async () => {
    setSocialSessionTokenGetter(() => sessionTokenRef.current);
    try {
      const data = await getSocialAuthSession();
      if (data.sessionToken) {
        sessionTokenRef.current = data.sessionToken;
      }
      if (Array.isArray(data.providers) && data.providers.length > 0) {
        setProviders(data.providers);
      }
      setConnections(data.connections || {});
    } catch {
      // Keep default provider catalog offline; surface error only on active connect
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
      if (!isTrustedOAuthMessageOrigin(event.origin)) return;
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
  }, [refreshSocialSession]);

  const connectSocial = useCallback(
    async (provider: SocialProviderId) => {
      setError(null);
      setSetupGuide(null);
      setConnectingProvider(provider);

      try {
        const originToUse = getLinkedWebsiteOrigin();
        const res = await getSocialAuthUrl(provider, originToUse);
        if (res.sessionToken) {
          sessionTokenRef.current = res.sessionToken;
        }

        if (!res.configured || !res.authUrl) {
          setConnectingProvider(null);
          setSetupGuide({
            provider,
            callbackUrl: res.callbackUrl,
            requiredEnvVars: res.requiredEnvVars,
            developerPortalUrl: res.developerPortalUrl,
          });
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
    [refreshSocialSession]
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

  return (
    <SocialAuthContext.Provider
      value={{
        providers,
        connections,
        loading,
        connectingProvider,
        error,
        setupGuide,
        linkedOrigin,
        connectSocial,
        disconnectSocial,
        refreshSocialSession,
        clearError: () => setError(null),
        clearSetupGuide: () => setSetupGuide(null),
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
