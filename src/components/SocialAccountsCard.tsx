import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Link2, LogIn, LogOut, X } from 'lucide-react';
import { useSocialAuth } from '../auth/SocialAuthContext';
import { PlatformIcon } from './PlatformIcon';

export const SocialAccountsCard: React.FC = () => {
  const {
    providers,
    connections,
    loading,
    connectingProvider,
    error,
    setupGuide,
    linkedOrigin,
    connectSocial,
    disconnectSocial,
    clearError,
    clearSetupGuide,
  } = useSocialAuth();

  const [copiedCallback, setCopiedCallback] = useState(false);

  const handleCopyCallback = async (callbackUrl: string) => {
    try {
      await navigator.clipboard.writeText(callbackUrl);
      setCopiedCallback(true);
      window.setTimeout(() => setCopiedCallback(false), 1800);
    } catch {
      // Ignore clipboard write restrictions
    }
  };

  return (
    <section className="rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">Social Media Accounts</h2>
          <p className="text-xs text-stone-500 dark:text-[#999999]">
            Sign in with Facebook, YouTube, Twitter / X, Instagram, TikTok, or SoundCloud to inspect and download authorized videos directly.
          </p>
          {linkedOrigin && (
            <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-mono-nums text-stone-500 dark:text-[#888888]">
              <Link2 className="w-3 h-3 text-[#FFD21F]" />
              Linked domain: {linkedOrigin.replace(/^https?:\/\//i, '')}
            </p>
          )}
        </div>
      </div>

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
              OAuth App Configuration Needed ({setupGuide.provider})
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
            Register this callback URL in your developer portal and set the server environment variables to enable live sign-in:
          </p>
          <div className="rounded-lg bg-black/5 dark:bg-[#121212] border border-stone-200 dark:border-[#292929] p-2 flex items-center justify-between gap-2">
            <span className="font-mono-nums text-[11px] truncate text-stone-800 dark:text-stone-200">
              {setupGuide.callbackUrl}
            </span>
            <button
              type="button"
              onClick={() => void handleCopyCallback(setupGuide.callbackUrl)}
              className="px-2 py-1 rounded-md bg-[#FFD21F] text-[#121212] text-[10px] font-bold inline-flex items-center gap-1 shrink-0"
            >
              {copiedCallback ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              {copiedCallback ? 'Copied' : 'Copy'}
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <span className="font-mono-nums text-[11px] text-[#B45309] dark:text-[#FFD21F]">
              Env: {setupGuide.requiredEnvVars.join(', ')}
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
                        ? `Ready · ${provider.scopesLabel}`
                        : `OAuth ready · Requires app keys on server`}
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
              ) : (
                <button
                  type="button"
                  disabled={loading || isConnecting}
                  onClick={() => void connectSocial(provider.id)}
                  className="min-h-[36px] px-3.5 rounded-xl bg-[#FFD21F] text-[#121212] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 disabled:opacity-60"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  {isConnecting ? 'Signing in...' : 'Login'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
