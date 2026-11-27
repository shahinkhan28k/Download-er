import React, { useEffect, useState } from 'react';
import { Activity, Check, Copy, ExternalLink, Globe, RefreshCw, Save, ShieldCheck } from 'lucide-react';
import firebaseConfig from '../../firebase-applet-config.json';
import { useAuth } from '../auth/AuthContext';
import { useSocialAuth } from '../auth/SocialAuthContext';
import {
  getApiBaseUrl,
  getCanonicalAppOrigin,
  isNativeCapacitorApp,
  setCustomApiBaseUrl,
} from '../config/apiBase';
import { getAdminOverview, updateAdminConfig } from '../services/apiClient';
import { getFirestoreRuntimeConfig, saveFirestoreRuntimeConfig } from '../services/firebase';
import { formatBytes } from '../utils/formatters';

export const AdminPage: React.FC = () => {
  const { user, isAdmin, getIdToken } = useAuth();
  const { providers: socialProviders, linkedOrigin } = useSocialAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [data, setData] = useState<Awaited<ReturnType<typeof getAdminOverview>> | null>(null);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [rateLimit, setRateLimit] = useState(60);
  const [maxFileSizeMb, setMaxFileSizeMb] = useState(500);
  const [liveHostingUrl, setLiveHostingUrl] = useState(() => {
    if (!isNativeCapacitorApp() && typeof window !== 'undefined' && window.location.protocol === 'https:') {
      return window.location.origin;
    }
    return getApiBaseUrl() || getCanonicalAppOrigin();
  });
  const [saving, setSaving] = useState(false);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // Ignore clipboard write restrictions
    }
  };

  const loadData = async () => {
    if (!user || !isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Missing Firebase ID token.');
      const [overview, fsConfig] = await Promise.all([
        getAdminOverview(token),
        getFirestoreRuntimeConfig().catch(() => null),
      ]);
      setData(overview);
      setMaintenanceMode(fsConfig?.maintenanceMode ?? overview.config.maintenanceMode);
      setRateLimit(fsConfig?.rateLimitPerMinute ?? overview.config.rateLimitPerMinute);
      setMaxFileSizeMb(fsConfig?.maxFileSizeMb ?? overview.config.maxFileSizeMb);
      if (fsConfig?.liveHostingUrl) {
        setLiveHostingUrl(fsConfig.liveHostingUrl);
      } else if (overview.config.liveHostingUrl) {
        setLiveHostingUrl(overview.config.liveHostingUrl);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isAdmin]);

  if (!isAdmin) {
    return (
      <div className="px-4 py-12 max-w-md mx-auto text-center space-y-3">
        <ShieldCheck className="w-10 h-10 text-[#FFD21F] mx-auto" />
        <h1 className="text-lg font-bold">Administrator Access Required</h1>
        <p className="text-xs text-stone-500 dark:text-[#999999]">
          Sign in with an authorized administrator Google account in Settings to view server telemetry and configuration.
        </p>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedNotice(null);
    try {
      const cleanedDomain = liveHostingUrl.trim().replace(/\/+$/, '');
      if (cleanedDomain && !/^https:\/\/[^\s]+$/i.test(cleanedDomain)) {
        throw new Error('Live Hosting Domain must start with https://');
      }

      const token = await getIdToken();
      if (!token) throw new Error('Missing Firebase ID token.');

      await Promise.all([
        updateAdminConfig(token, {
          maintenanceMode,
          rateLimitPerMinute: rateLimit,
          maxFileSizeMb,
          ...(cleanedDomain ? { liveHostingUrl: cleanedDomain } : {}),
        }),
        saveFirestoreRuntimeConfig(user?.email || 'admin', {
          maintenanceMode,
          rateLimitPerMinute: rateLimit,
          maxFileSizeMb,
          ...(cleanedDomain ? { liveHostingUrl: cleanedDomain } : {}),
        }),
      ]);

      if (cleanedDomain && isNativeCapacitorApp()) {
        setCustomApiBaseUrl(cleanedDomain);
      }
      setSavedNotice(
        cleanedDomain
          ? `Configuration saved to Firebase and synced for APKs under ${cleanedDomain}`
          : 'Configuration saved to Firebase.'
      );
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update configuration.');
    } finally {
      setSaving(false);
    }
  };

  const activeCallbackOrigin =
    (liveHostingUrl && liveHostingUrl.trim().replace(/\/+$/, '')) ||
    linkedOrigin ||
    getCanonicalAppOrigin();
  const activeHostname = activeCallbackOrigin
    ? activeCallbackOrigin.replace(/^https?:\/\//i, '').replace(/\/.*$/, '')
    : '';

  return (
    <div className="px-4 py-6 max-w-4xl mx-auto w-full space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Activity className="w-5 h-5 text-[#FFD21F]" />
          <h1 className="text-xl font-bold font-display">Admin Console</h1>
        </div>
        <button
          onClick={() => void loadData()}
          className="min-h-[40px] px-3.5 rounded-xl border border-stone-300 dark:border-[#292929] text-xs font-medium inline-flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-3 text-xs text-red-400">
          {error}
        </div>
      )}

      {savedNotice && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs text-emerald-400">
          {savedNotice}
        </div>
      )}

      {data && (
        <>
          {/* KPI Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-4">
              <p className="text-xs text-stone-500 dark:text-[#999999]">Active Sessions</p>
              <p className="text-2xl font-bold font-mono-nums mt-1">
                {data.telemetry.activeSessions}
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-4">
              <p className="text-xs text-stone-500 dark:text-[#999999]">Link Inspections</p>
              <p className="text-2xl font-bold font-mono-nums mt-1">
                {data.telemetry.totalInspections}
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-4">
              <p className="text-xs text-stone-500 dark:text-[#999999]">Streams Served</p>
              <p className="text-2xl font-bold font-mono-nums mt-1">
                {data.telemetry.totalStreams}
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-4">
              <p className="text-xs text-stone-500 dark:text-[#999999]">Total Traffic</p>
              <p className="text-2xl font-bold font-mono-nums mt-1">
                {formatBytes(data.telemetry.totalBytesServed)}
              </p>
            </div>
          </div>

          {/* Runtime Config */}
          <form
            onSubmit={handleSave}
            className="rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-5 space-y-4 text-xs"
          >
            <h2 className="text-sm font-bold">Runtime Guardrails &amp; Firebase Domain Sync</h2>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="font-medium inline-flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-[#FFD21F]" />
                  Live Hosting Domain (Cloud Run &amp; APK Target)
                </label>
                {!isNativeCapacitorApp() && typeof window !== 'undefined' && window.location.protocol === 'https:' && (
                  <button
                    type="button"
                    onClick={() => setLiveHostingUrl(window.location.origin)}
                    className="text-[11px] font-semibold text-[#FFD21F] hover:underline"
                  >
                    Use Current Domain
                  </button>
                )}
              </div>
              <input
                type="url"
                value={liveHostingUrl}
                onChange={(e) => setLiveHostingUrl(e.target.value)}
                placeholder="https://your-live-domain.run.app"
                className="w-full rounded-xl bg-stone-100 dark:bg-[#121212] border border-stone-300 dark:border-[#292929] p-2.5 font-mono-nums"
              />
              <p className="text-[11px] text-stone-500 dark:text-[#999999]">
                Saved in Firebase Firestore. Any installed FlashDown APK automatically connects to this live domain.
              </p>
            </div>
            <label className="flex items-center justify-between">
              <span className="font-medium">Maintenance Mode</span>
              <input
                type="checkbox"
                checked={maintenanceMode}
                onChange={(e) => setMaintenanceMode(e.target.checked)}
                className="w-5 h-5 accent-[#FFD21F]"
              />
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium mb-1">Rate Limit (requests / min)</label>
                <input
                  type="number"
                  min={5}
                  max={1000}
                  value={rateLimit}
                  onChange={(e) => setRateLimit(Number(e.target.value))}
                  className="w-full rounded-xl bg-stone-100 dark:bg-[#121212] border border-stone-300 dark:border-[#292929] p-2.5 font-mono-nums"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Max Stream File Size (MB)</label>
                <input
                  type="number"
                  min={10}
                  max={2048}
                  value={maxFileSizeMb}
                  onChange={(e) => setMaxFileSizeMb(Number(e.target.value))}
                  className="w-full rounded-xl bg-stone-100 dark:bg-[#121212] border border-stone-300 dark:border-[#292929] p-2.5 font-mono-nums"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] px-5 rounded-xl bg-[#FFD21F] text-[#121212] font-bold inline-flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Syncing...' : 'Save & Sync Domain to Apps'}
            </button>
          </form>

          {/* OAuth Callback URLs & Firebase Authorized Domains */}
          <div className="rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-5 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold">
                OAuth Callback URLs &amp; Firebase Authorized Domains
              </h2>
              <span className="font-mono-nums text-[11px] text-stone-500 dark:text-[#999999]">
                Firebase Project: {firebaseConfig.projectId}
              </span>
            </div>

            {activeHostname && (
              <div className="rounded-xl border border-stone-200 dark:border-[#292929] bg-stone-50 dark:bg-[#141414] p-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">Firebase Authorized Domain</p>
                  <p className="font-mono-nums text-[11px] text-stone-500 dark:text-[#999999]">
                    {activeHostname} (plus {firebaseConfig.authDomain})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopy('admin_fb_host', activeHostname)}
                  className="px-2.5 py-1 rounded-lg bg-[#FFD21F] text-[#121212] text-[11px] font-bold inline-flex items-center gap-1"
                >
                  {copiedKey === 'admin_fb_host' ? (
                    <Check className="w-3 h-3" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  {copiedKey === 'admin_fb_host' ? 'Copied' : 'Copy Domain'}
                </button>
              </div>
            )}

            <div className="space-y-2">
              {socialProviders.map((sp) => {
                const cbUrl = activeCallbackOrigin
                  ? `${activeCallbackOrigin}/api/social-auth/${sp.id}/callback`
                  : `/api/social-auth/${sp.id}/callback`;
                return (
                  <div
                    key={sp.id}
                    className="rounded-xl border border-stone-200 dark:border-[#292929] p-3 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold">{sp.name}</span>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[11px] font-semibold ${
                            sp.configured ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {sp.configured ? 'Configured' : `Env: ${sp.requiredEnvVars.join(', ')}`}
                        </span>
                        <a
                          href={sp.developerPortalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#FFD21F] inline-flex items-center gap-1 hover:underline"
                        >
                          Console <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                    {sp.consoleSettingName && (
                      <p className="text-[11px] text-stone-500 dark:text-[#999999]">
                        Register in: {sp.consoleSettingName}
                      </p>
                    )}
                    <div className="rounded-lg bg-black/5 dark:bg-[#121212] border border-stone-200 dark:border-[#292929] px-2.5 py-1.5 flex items-center justify-between gap-2">
                      <span className="font-mono-nums text-[11px] truncate">{cbUrl}</span>
                      <button
                        type="button"
                        onClick={() => void handleCopy(`admin_cb_${sp.id}`, cbUrl)}
                        className="px-2 py-0.5 rounded bg-[#FFD21F] text-[#121212] text-[10px] font-bold shrink-0"
                      >
                        {copiedKey === `admin_cb_${sp.id}` ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Provider Credential Status */}
          <div className="rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-5 space-y-3 text-xs">
            <h2 className="text-sm font-bold">Provider Availability</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {data.providers.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-stone-200 dark:border-[#292929] px-3.5 py-2.5 flex items-center justify-between"
                >
                  <span className="font-medium">{p.name}</span>
                  <span className={p.configured ? 'text-emerald-400 font-semibold' : 'text-stone-500'}>
                    {p.configured ? 'Configured' : 'Public / Unconfigured'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
