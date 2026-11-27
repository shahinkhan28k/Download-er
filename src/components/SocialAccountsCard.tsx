import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Link2,
  LogIn,
  LogOut,
  RefreshCw,
  Settings2,
  X,
} from 'lucide-react';
import { useSocialAuth } from '../auth/SocialAuthContext';
import { getApiBaseUrl, isNativeCapacitorApp, setCustomApiBaseUrl } from '../config/apiBase';
import { PlatformIcon } from './PlatformIcon';

export const SocialAccountsCard: React.FC = () => {
  const {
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
  } = useSocialAuth();

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showAllCallbacks, setShowAllCallbacks] = useState(false);
  const [nativeServerInput, setNativeServerInput] = useState(() => getApiBaseUrl());
  const nativeAndroid = isNativeCapacitorApp();

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // Ignore clipboard write restrictions
    }
  };

  const displayOrigin =
    linkedOrigin || (typeof window !== 'undefined' ? window.location.origin : '');
  const displayHostname = displayOrigin
    ? displayOrigin.replace(/^https?:\/\//i, '').replace(/\/.*$/, '')
    : '';

  return (
    <section className="rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold">Social Media Accounts</h2>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                backendStatus === 'online'
                  ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/25'
                  : backendStatus === 'offline'
                    ? 'bg-red-500/10 text-red-400 border-red-500/25'
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/25'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  backendStatus === 'online'
                    ? 'bg-emerald-500'
                    : backendStatus === 'offline'
                      ? 'bg-red-500'
                      : 'bg-amber-400 animate-pulse'
                }`}
              />
              {backendStatus === 'online'
                ? 'Server Online'
                : backendStatus === 'offline'
                  ? 'Server Offline'
                  : 'Checking...'}
            </span>
          </div>
          <p className="text-xs text-stone-500 dark:text-[#999999] mt-0.5">
            Sign in with Facebook, YouTube, Twitter / X, Instagram, TikTok, or SoundCloud to inspect and download authorized videos directly.
          </p>
          {displayHostname && (
            <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-mono-nums text-stone-500 dark:text-[#888888] break-all">
              <Link2 className="w-3 h-3 text-[#FFD21F] shrink-0" />
              Linked domain: {displayHostname}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => void refreshSocialSession()}
          disabled={backendStatus === 'checking'}
          className="min-h-[32px] px-2.5 rounded-lg border border-stone-200 dark:border-[#292929] text-[11px] font-medium inline-flex items-center gap-1 text-stone-600 dark:text-[#CCCCCC] hover:border-[#FFD21F] shrink-0 disabled:opacity-60"
          title="Verify inspection server health"
        >
          <RefreshCw className={`w-3 h-3 ${backendStatus === 'checking' ? 'animate-spin' : ''}`} />
          Check
        </button>
      </div>

      {backendStatus === 'offline' && backendError && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/25 px-3 py-2.5 text-xs text-red-400 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span>{backendError}</span>
            <button
              type="button"
              onClick={() => void refreshSocialSession()}
              className="px-2.5 py-1 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-[11px] font-semibold text-red-200 shrink-0"
            >
              Retry
            </button>
          </div>
          {nativeAndroid && (
            <div className="flex flex-col sm:flex-row gap-2 pt-1 border-t border-red-500/20">
              <input
                type="url"
                value={nativeServerInput}
                onChange={(e) => setNativeServerInput(e.target.value)}
                placeholder="https://your-flashdown-server.run.app"
                className="flex-1 rounded-lg bg-[#121212] border border-red-500/30 px-2.5 py-1.5 text-[11px] text-white"
              />
              <button
                type="button"
                onClick={() => {
                  setCustomApiBaseUrl(nativeServerInput);
                  void refreshSocialSession();
                }}
                className="px-3 py-1.5 rounded-lg bg-[#FFD21F] text-[#121212] text-[11px] font-bold shrink-0"
              >
                Save &amp; Connect
              </button>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/25 px-3 py-2 text-xs text-red-500 flex items-center justify-between gap-2">
          <span>{error}</span>
          <button
            type="button"
            onClick={clearError}
            className="p-1 text-red-400 hover:text-red-300"
            aria-label="Dismiss error"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {setupGuide && (
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3 text-xs space-y-2">
          <div className="flex items-start justify-between gap-2">
            <p className="font-semibold text-stone-900 dark:text-white">
              OAuth App Configuration Needed ({setupGuide.providerName})
            </p>
            <button
              type="button"
              onClick={clearSetupGuide}
              className="p-0.5 text-stone-400 hover:text-white"
              aria-label="Close setup details"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-stone-600 dark:text-[#CCCCCC] leading-relaxed">
            Register this exact callback URL under{' '}
            <span className="font-semibold text-stone-900 dark:text-white">
              {setupGuide.consoleSettingName}
            </span>{' '}
            and set the Client ID &amp; Secret on the server:
          </p>
          <div className="rounded-lg bg-black/5 dark:bg-[#121212] border border-stone-200 dark:border-[#292929] p-2 flex items-center justify-between gap-2">
            <span className="font-mono-nums text-[11px] truncate text-stone-800 dark:text-stone-200">
              {setupGuide.callbackUrl}
            </span>
            <button
              type="button"
              onClick={() => void handleCopy(`guide_${setupGuide.provider}`, setupGuide.callbackUrl)}
              className="px-2 py-1 rounded-md bg-[#FFD21F] text-[#121212] text-[10px] font-bold inline-flex items-center gap-1 shrink-0"
            >
              {copiedKey === `guide_${setupGuide.provider}` ? (
                <Check className="w-3 h-3" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
              {copiedKey === `guide_${setupGuide.provider}` ? 'Copied' : 'Copy'}
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <span className="font-mono-nums text-[11px] text-[#B45309] dark:text-[#FFD21F]">
              Server Env: {setupGuide.requiredEnvVars.join(', ')}
            </span>
            <a
              href={setupGuide.developerPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FFD21F] hover:underline"
            >
              Developer Portal
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      )}

      <div className="divide-y divide-stone-200 dark:divide-[#292929]/70 rounded-xl border border-stone-200 dark:border-[#292929] overflow-hidden">
        {providers.map((provider) => {
          const conn = connections[provider.id];
          const isConnecting = connectingProvider === provider.id;
          const canLogin = provider.configured && backendStatus === 'online';
          return (
            <div
              key={provider.id}
              className="px-3.5 py-3 flex items-center justify-between gap-3 bg-stone-50/50 dark:bg-[#141414]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <PlatformIcon platform={provider.id} className="w-9 h-9 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{provider.name}</p>
                  {conn ? (
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 truncate">
                      Connected as {conn.displayName}
                      {conn.username ? ` (${conn.username})` : ''}
                    </p>
                  ) : (
                    <p className="text-[11px] text-stone-500 dark:text-[#999999] truncate">
                      {provider.configured
                        ? `Configured · ${provider.scopesLabel}`
                        : `Not configured · Needs ${provider.requiredEnvVars[0]}`}
                    </p>
                  )}
                </div>
              </div>

              {conn ? (
                <button
                  type="button"
                  onClick={() => void disconnectSocial(provider.id)}
                  className="min-h-[36px] px-3 rounded-xl border border-stone-300 dark:border-[#292929] text-xs font-medium inline-flex items-center gap-1.5 shrink-0 hover:bg-stone-100 dark:hover:bg-[#1E1E1E]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Disconnect
                </button>
              ) : provider.configured ? (
                <button
                  type="button"
                  disabled={loading || isConnecting || !canLogin}
                  onClick={() => void connectSocial(provider.id)}
                  className="min-h-[36px] px-3.5 rounded-xl bg-[#FFD21F] text-[#121212] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 disabled:opacity-50"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  {isConnecting ? 'Signing in...' : 'Login'}
                </button>
              ) : (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openSetupGuide(provider.id)}
                    className="min-h-[36px] px-2.5 rounded-xl border border-stone-300 dark:border-[#292929] text-[11px] font-semibold text-stone-700 dark:text-[#CCCCCC] hover:border-[#FFD21F] inline-flex items-center gap-1"
                  >
                    <Settings2 className="w-3.5 h-3.5 text-[#FFD21F]" />
                    Setup
                  </button>
                  <button
                    type="button"
                    disabled
                    title={`Configure ${provider.requiredEnvVars.join(' & ')} on the server to enable login`}
                    className="min-h-[36px] px-3 rounded-xl bg-stone-200 dark:bg-[#242424] text-stone-500 dark:text-[#777777] text-xs font-semibold inline-flex items-center gap-1.5 cursor-not-allowed"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    Login
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Dynamic Callback URLs & Firebase Domain Checklist */}
      <div className="rounded-xl border border-stone-200 dark:border-[#292929] bg-stone-50/50 dark:bg-[#141414] overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAllCallbacks((prev) => !prev)}
          className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-medium text-stone-700 dark:text-[#CCCCCC] hover:bg-stone-100/70 dark:hover:bg-[#1B1B1B]"
        >
          <span>OAuth Callback URLs &amp; Firebase Authorized Domains</span>
          {showAllCallbacks ? (
            <ChevronUp className="w-4 h-4 text-[#FFD21F]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-stone-400" />
          )}
        </button>

        {showAllCallbacks && (
          <div className="px-3.5 pb-3.5 pt-1 space-y-3 border-t border-stone-200 dark:border-[#292929] text-[11px]">
            {displayHostname && (
              <div className="rounded-lg bg-black/5 dark:bg-[#121212] border border-stone-200 dark:border-[#292929] p-2.5 space-y-1">
                <p className="font-semibold text-stone-800 dark:text-stone-200">
                  Firebase Authorized Domains (Authentication → Settings)
                </p>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-nums text-stone-600 dark:text-[#CCCCCC] truncate">
                    {displayHostname}
                    {firebaseAuthDomain ? ` · ${firebaseAuthDomain}` : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopy('fb_domain', displayHostname)}
                    className="px-2 py-0.5 rounded bg-[#FFD21F] text-[#121212] text-[10px] font-bold shrink-0"
                  >
                    {copiedKey === 'fb_domain' ? 'Copied' : 'Copy Host'}
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2">
              {providers.map((provider) => {
                const cbUrl =
                  provider.callbackUrl ||
                  (displayOrigin
                    ? `${displayOrigin}/api/social-auth/${provider.id}/callback`
                    : `/api/social-auth/${provider.id}/callback`);
                return (
                  <div
                    key={`cb_${provider.id}`}
                    className="rounded-lg bg-black/5 dark:bg-[#121212] border border-stone-200 dark:border-[#292929] p-2 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-stone-800 dark:text-white">
                        {provider.name}
                      </span>
                      <span
                        className={`text-[10px] font-semibold ${
                          provider.configured ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {provider.configured ? 'Keys Set' : provider.requiredEnvVars.join(' / ')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-nums text-[10px] text-stone-600 dark:text-[#BBBBBB] truncate">
                        {cbUrl}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopy(`cb_${provider.id}`, cbUrl)}
                        className="px-2 py-0.5 rounded bg-[#FFD21F] text-[#121212] text-[10px] font-bold shrink-0"
                      >
                        {copiedKey === `cb_${provider.id}` ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
