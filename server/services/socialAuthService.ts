import crypto from 'crypto';
import type { Request, Response } from 'express';
import { envConfig, runtimeAdminSettings } from '../config/env.ts';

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

interface StoredTokenEntry extends SocialAccountConnection {
  accessToken: string;
  expiresAt?: number;
}

interface SocialSessionData {
  id: string;
  createdAt: number;
  updatedAt: number;
  tokens: Partial<Record<SocialProviderId, StoredTokenEntry>>;
}

interface PendingOAuthState {
  stateId: string;
  provider: SocialProviderId;
  sessionId: string;
  redirectUri: string;
  codeVerifier?: string;
  expiresAt: number;
}

export interface SocialProviderMeta {
  id: SocialProviderId;
  name: string;
  configured: boolean;
  requiredEnvVars: string[];
  developerPortalUrl: string;
  scopesLabel: string;
}

const DEFAULT_PUBLIC_APP_URL =
  'https://download-er-com.onrender.com';

const ALLOWED_REDIRECT_ORIGINS =
  /^(https:\/\/download-er-com\.onrender\.com|https:\/\/[a-z0-9-]+\.onrender\.com|https:\/\/ais-(dev|pre)-[a-z0-9-]+\.run\.app|https?:\/\/localhost(:\d+)?)$/i;

const SESSION_COOKIE_NAME = 'fd_social_sid';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const STATE_TTL_MS = 10 * 60 * 1000;

const SESSION_SIGNING_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const sessions = new Map<string, SocialSessionData>();
const pendingStates = new Map<string, PendingOAuthState>();

function pruneExpired(): void {
  const now = Date.now();
  for (const [id, session] of sessions.entries()) {
    if (now - session.updatedAt > SESSION_TTL_MS) {
      sessions.delete(id);
    }
  }
  for (const [key, st] of pendingStates.entries()) {
    if (st.expiresAt <= now) {
      pendingStates.delete(key);
    }
  }
}

function signValue(value: string): string {
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(value)
    .digest('base64url');
  return `${value}.${sig}`;
}

function verifySignedValue(signed: string): string | null {
  const idx = signed.lastIndexOf('.');
  if (idx <= 0) return null;
  const raw = signed.slice(0, idx);
  const sig = signed.slice(idx + 1);
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(raw)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  return raw;
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const key = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

export function extractSessionTokenFromRequest(req: Request): string | null {
  const headerToken = req.headers['x-social-session'];
  if (typeof headerToken === 'string' && headerToken.trim()) {
    return headerToken.trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[SESSION_COOKIE_NAME] || null;
}

export function getOrCreateSocialSession(
  req: Request,
  res?: Response
): { session: SocialSessionData; signedToken: string } {
  pruneExpired();
  const rawToken = extractSessionTokenFromRequest(req);
  if (rawToken) {
    const sessionId = verifySignedValue(rawToken);
    if (sessionId) {
      const existing = sessions.get(sessionId);
      if (existing) {
        existing.updatedAt = Date.now();
        return { session: existing, signedToken: rawToken };
      }
    }
  }

  const newId = crypto.randomBytes(24).toString('hex');
  const now = Date.now();
  const created: SocialSessionData = {
    id: newId,
    createdAt: now,
    updatedAt: now,
    tokens: {},
  };
  sessions.set(newId, created);
  const signedToken = signValue(newId);

  if (res) {
    setSocialSessionCookie(res, signedToken);
  }
  return { session: created, signedToken };
}

export function setSocialSessionCookie(res: Response, signedToken: string): void {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(signedToken)}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=86400`
  );
}

export function getUserSocialTokensForRequest(
  req: Request
): Partial<Record<SocialProviderId, string>> {
  pruneExpired();
  const rawToken = extractSessionTokenFromRequest(req);
  if (!rawToken) return {};
  const sessionId = verifySignedValue(rawToken);
  if (!sessionId) return {};
  const session = sessions.get(sessionId);
  if (!session) return {};

  const now = Date.now();
  const out: Partial<Record<SocialProviderId, string>> = {};
  for (const [provider, entry] of Object.entries(session.tokens) as Array<
    [SocialProviderId, StoredTokenEntry | undefined]
  >) {
    if (entry?.accessToken && (!entry.expiresAt || entry.expiresAt > now)) {
      out[provider] = entry.accessToken;
    }
  }
  return out;
}

export function getSafeSessionConnections(
  session: SocialSessionData
): Partial<Record<SocialProviderId, SocialAccountConnection>> {
  const now = Date.now();
  const out: Partial<Record<SocialProviderId, SocialAccountConnection>> = {};
  for (const [provider, entry] of Object.entries(session.tokens) as Array<
    [SocialProviderId, StoredTokenEntry | undefined]
  >) {
    if (entry && (!entry.expiresAt || entry.expiresAt > now)) {
      out[provider] = {
        provider: entry.provider,
        displayName: entry.displayName,
        username: entry.username,
        avatarUrl: entry.avatarUrl,
        connectedAt: entry.connectedAt,
      };
    }
  }
  return out;
}

export function resolveSafeAppOrigin(req: Request, requestedOrigin?: string): string {
  const cleanRequested = requestedOrigin?.trim().replace(/\/+$/, '');
  const reqHost = typeof req.headers.host === 'string' ? req.headers.host : '';
  const sameHostOrigin =
    reqHost && !/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(reqHost) ? `https://${reqHost}` : '';

  if (
    cleanRequested &&
    (ALLOWED_REDIRECT_ORIGINS.test(cleanRequested) ||
      cleanRequested === runtimeAdminSettings.liveHostingUrl ||
      (envConfig.appUrl && cleanRequested === envConfig.appUrl) ||
      (sameHostOrigin && cleanRequested === sameHostOrigin))
  ) {
    return cleanRequested;
  }
  const reqOrigin = req.headers.origin;
  if (
    typeof reqOrigin === 'string' &&
    (ALLOWED_REDIRECT_ORIGINS.test(reqOrigin.trim()) ||
      reqOrigin.trim().replace(/\/+$/, '') === runtimeAdminSettings.liveHostingUrl ||
      (envConfig.appUrl && reqOrigin.trim().replace(/\/+$/, '') === envConfig.appUrl) ||
      (sameHostOrigin && reqOrigin.trim().replace(/\/+$/, '') === sameHostOrigin))
  ) {
    return reqOrigin.trim().replace(/\/+$/, '');
  }
  return runtimeAdminSettings.liveHostingUrl || envConfig.appUrl || DEFAULT_PUBLIC_APP_URL;
}

export function getProviderCatalog(): SocialProviderMeta[] {
  const o = envConfig.socialOAuth;
  return [
    {
      id: 'facebook',
      name: 'Facebook',
      configured: Boolean(o.facebookAppId && o.facebookAppSecret),
      requiredEnvVars: ['FACEBOOK_APP_ID', 'FACEBOOK_APP_SECRET'],
      developerPortalUrl: 'https://developers.facebook.com/apps/',
      scopesLabel: 'public_profile, user_videos',
    },
    {
      id: 'youtube',
      name: 'YouTube (Google)',
      configured: Boolean(o.googleClientId && o.googleClientSecret),
      requiredEnvVars: ['GOOGLE_OAUTH_CLIENT_ID', 'GOOGLE_OAUTH_CLIENT_SECRET'],
      developerPortalUrl: 'https://console.cloud.google.com/apis/credentials',
      scopesLabel: 'youtube.readonly, userinfo.profile',
    },
    {
      id: 'twitter',
      name: 'Twitter / X',
      configured: Boolean(o.twitterClientId && o.twitterClientSecret),
      requiredEnvVars: ['TWITTER_CLIENT_ID', 'TWITTER_CLIENT_SECRET'],
      developerPortalUrl: 'https://developer.x.com/en/portal/dashboard',
      scopesLabel: 'tweet.read, users.read',
    },
    {
      id: 'instagram',
      name: 'Instagram',
      configured: Boolean(o.instagramAppId && o.instagramAppSecret),
      requiredEnvVars: ['INSTAGRAM_APP_ID', 'INSTAGRAM_APP_SECRET'],
      developerPortalUrl: 'https://developers.facebook.com/apps/',
      scopesLabel: 'instagram_business_basic',
    },
    {
      id: 'tiktok',
      name: 'TikTok',
      configured: Boolean(o.tiktokClientKey && o.tiktokClientSecret),
      requiredEnvVars: ['TIKTOK_CLIENT_KEY', 'TIKTOK_CLIENT_SECRET'],
      developerPortalUrl: 'https://developers.tiktok.com/apps/',
      scopesLabel: 'user.info.basic, video.list',
    },
    {
      id: 'soundcloud',
      name: 'SoundCloud',
      configured: Boolean(o.soundcloudClientId && o.soundcloudClientSecret),
      requiredEnvVars: ['SOUNDCLOUD_CLIENT_ID', 'SOUNDCLOUD_CLIENT_SECRET'],
      developerPortalUrl: 'https://soundcloud.com/you/apps',
      scopesLabel: 'non-expiring',
    },
  ];
}

export function isValidSocialProvider(id: string): id is SocialProviderId {
  return ['facebook', 'youtube', 'twitter', 'instagram', 'tiktok', 'soundcloud'].includes(id);
}

export function buildAuthorizationUrl(
  provider: SocialProviderId,
  sessionId: string,
  appOrigin: string
): {
  configured: boolean;
  authUrl?: string;
  callbackUrl: string;
  requiredEnvVars: string[];
  developerPortalUrl: string;
} {
  const meta = getProviderCatalog().find((p) => p.id === provider)!;
  const callbackUrl = `${appOrigin}/api/social-auth/${provider}/callback`;

  if (!meta.configured) {
    return {
      configured: false,
      callbackUrl,
      requiredEnvVars: meta.requiredEnvVars,
      developerPortalUrl: meta.developerPortalUrl,
    };
  }

  const stateId = crypto.randomBytes(24).toString('hex');
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url');
  const signedState = signValue(stateId);

  pendingStates.set(stateId, {
    stateId,
    provider,
    sessionId,
    redirectUri: callbackUrl,
    codeVerifier,
    expiresAt: Date.now() + STATE_TTL_MS,
  });

  const o = envConfig.socialOAuth;
  let authUrl = '';

  switch (provider) {
    case 'facebook': {
      const p = new URLSearchParams({
        client_id: o.facebookAppId,
        redirect_uri: callbackUrl,
        state: signedState,
        response_type: 'code',
        scope: 'public_profile,user_videos',
      });
      authUrl = `https://www.facebook.com/v20.0/dialog/oauth?${p.toString()}`;
      break;
    }
    case 'youtube': {
      const p = new URLSearchParams({
        client_id: o.googleClientId,
        redirect_uri: callbackUrl,
        state: signedState,
        response_type: 'code',
        access_type: 'offline',
        prompt: 'consent',
        scope:
          'https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/userinfo.profile',
      });
      authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${p.toString()}`;
      break;
    }
    case 'twitter': {
      const p = new URLSearchParams({
        response_type: 'code',
        client_id: o.twitterClientId,
        redirect_uri: callbackUrl,
        scope: 'tweet.read users.read offline.access',
        state: signedState,
        code_challenge: codeChallenge,
        code_challenge_method: 'S256',
      });
      authUrl = `https://twitter.com/i/oauth2/authorize?${p.toString()}`;
      break;
    }
    case 'instagram': {
      const p = new URLSearchParams({
        client_id: o.instagramAppId,
        redirect_uri: callbackUrl,
        scope: 'instagram_business_basic',
        response_type: 'code',
        state: signedState,
      });
      authUrl = `https://www.instagram.com/oauth/authorize?${p.toString()}`;
      break;
    }
    case 'tiktok': {
      const p = new URLSearchParams({
        client_key: o.tiktokClientKey,
        redirect_uri: callbackUrl,
        scope: 'user.info.basic,video.list',
        response_type: 'code',
        state: signedState,
        code_challenge: codeChallenge,
        code_challenge_method: 'S256',
      });
      authUrl = `https://www.tiktok.com/v2/auth/authorize/?${p.toString()}`;
      break;
    }
    case 'soundcloud': {
      const p = new URLSearchParams({
        client_id: o.soundcloudClientId,
        redirect_uri: callbackUrl,
        response_type: 'code',
        scope: 'non-expiring',
        state: signedState,
      });
      authUrl = `https://secure.soundcloud.com/authorize?${p.toString()}`;
      break;
    }
  }

  return {
    configured: true,
    authUrl,
    callbackUrl,
    requiredEnvVars: meta.requiredEnvVars,
    developerPortalUrl: meta.developerPortalUrl,
  };
}

export async function completeOAuthCallback(
  provider: SocialProviderId,
  code: string,
  signedState: string
): Promise<{
  session: SocialSessionData;
  signedSessionToken: string;
  connection: SocialAccountConnection;
}> {
  pruneExpired();
  const stateId = verifySignedValue(signedState);
  if (!stateId) {
    throw new Error('Invalid OAuth state signature.');
  }

  const pending = pendingStates.get(stateId);
  pendingStates.delete(stateId);
  if (!pending || pending.provider !== provider || pending.expiresAt <= Date.now()) {
    throw new Error('OAuth login session expired or mismatched. Please try again.');
  }

  let session = sessions.get(pending.sessionId);
  if (!session) {
    session = {
      id: pending.sessionId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      tokens: {},
    };
    sessions.set(pending.sessionId, session);
  }

  const o = envConfig.socialOAuth;
  let accessToken = '';
  let expiresInSec: number | undefined;
  let displayName = `${provider.charAt(0).toUpperCase()}${provider.slice(1)} Account`;
  let username: string | undefined;
  let avatarUrl: string | undefined;

  switch (provider) {
    case 'facebook': {
      const tokenUrl = new URL('https://graph.facebook.com/v20.0/oauth/access_token');
      tokenUrl.searchParams.set('client_id', o.facebookAppId);
      tokenUrl.searchParams.set('client_secret', o.facebookAppSecret);
      tokenUrl.searchParams.set('redirect_uri', pending.redirectUri);
      tokenUrl.searchParams.set('code', code);

      const tResp = await fetch(tokenUrl.toString(), { signal: AbortSignal.timeout(8000) });
      const tJson = (await tResp.json()) as {
        access_token?: string;
        expires_in?: number;
        error?: { message?: string };
      };
      if (!tResp.ok || !tJson.access_token) {
        throw new Error(tJson.error?.message || 'Facebook token exchange failed.');
      }
      accessToken = tJson.access_token;
      expiresInSec = tJson.expires_in;

      const meResp = await fetch(
        `https://graph.facebook.com/v20.0/me?fields=id,name,picture.type(normal)&access_token=${encodeURIComponent(accessToken)}`,
        { signal: AbortSignal.timeout(6000) }
      );
      if (meResp.ok) {
        const me = (await meResp.json()) as {
          name?: string;
          picture?: { data?: { url?: string } };
        };
        if (me.name) displayName = me.name;
        if (me.picture?.data?.url) avatarUrl = me.picture.data.url;
      }
      break;
    }

    case 'youtube': {
      const tResp = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: o.googleClientId,
          client_secret: o.googleClientSecret,
          redirect_uri: pending.redirectUri,
          grant_type: 'authorization_code',
        }),
        signal: AbortSignal.timeout(8000),
      });
      const tJson = (await tResp.json()) as {
        access_token?: string;
        expires_in?: number;
        error_description?: string;
      };
      if (!tResp.ok || !tJson.access_token) {
        throw new Error(tJson.error_description || 'Google / YouTube token exchange failed.');
      }
      accessToken = tJson.access_token;
      expiresInSec = tJson.expires_in;

      const meResp = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(6000),
      });
      if (meResp.ok) {
        const me = (await meResp.json()) as { name?: string; picture?: string };
        if (me.name) displayName = me.name;
        if (me.picture) avatarUrl = me.picture;
      }
      break;
    }

    case 'twitter': {
      const basicAuth = Buffer.from(`${o.twitterClientId}:${o.twitterClientSecret}`).toString(
        'base64'
      );
      const tResp = await fetch('https://api.twitter.com/2/oauth2/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: `Basic ${basicAuth}`,
        },
        body: new URLSearchParams({
          code,
          grant_type: 'authorization_code',
          client_id: o.twitterClientId,
          redirect_uri: pending.redirectUri,
          code_verifier: pending.codeVerifier || '',
        }),
        signal: AbortSignal.timeout(8000),
      });
      const tJson = (await tResp.json()) as {
        access_token?: string;
        expires_in?: number;
        error_description?: string;
      };
      if (!tResp.ok || !tJson.access_token) {
        throw new Error(tJson.error_description || 'Twitter / X token exchange failed.');
      }
      accessToken = tJson.access_token;
      expiresInSec = tJson.expires_in;

      const meResp = await fetch(
        'https://api.twitter.com/2/users/me?user.fields=profile_image_url,username',
        {
          headers: { Authorization: `Bearer ${accessToken}` },
          signal: AbortSignal.timeout(6000),
        }
      );
      if (meResp.ok) {
        const me = (await meResp.json()) as {
          data?: { name?: string; username?: string; profile_image_url?: string };
        };
        if (me.data?.name) displayName = me.data.name;
        if (me.data?.username) username = `@${me.data.username}`;
        if (me.data?.profile_image_url) avatarUrl = me.data.profile_image_url;
      }
      break;
    }

    case 'instagram': {
      const tResp = await fetch('https://api.instagram.com/oauth/access_token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: o.instagramAppId,
          client_secret: o.instagramAppSecret,
          grant_type: 'authorization_code',
          redirect_uri: pending.redirectUri,
          code,
        }),
        signal: AbortSignal.timeout(8000),
      });
      const tJson = (await tResp.json()) as {
        access_token?: string;
        error_message?: string;
      };
      if (!tResp.ok || !tJson.access_token) {
        throw new Error(tJson.error_message || 'Instagram token exchange failed.');
      }
      accessToken = tJson.access_token;

      const meResp = await fetch(
        `https://graph.instagram.com/me?fields=id,username&access_token=${encodeURIComponent(accessToken)}`,
        { signal: AbortSignal.timeout(6000) }
      );
      if (meResp.ok) {
        const me = (await meResp.json()) as { username?: string };
        if (me.username) {
          displayName = me.username;
          username = `@${me.username}`;
        }
      }
      break;
    }

    case 'tiktok': {
      const tResp = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_key: o.tiktokClientKey,
          client_secret: o.tiktokClientSecret,
          code,
          grant_type: 'authorization_code',
          redirect_uri: pending.redirectUri,
          code_verifier: pending.codeVerifier || '',
        }),
        signal: AbortSignal.timeout(8000),
      });
      const tJson = (await tResp.json()) as {
        access_token?: string;
        expires_in?: number;
        error_description?: string;
      };
      if (!tResp.ok || !tJson.access_token) {
        throw new Error(tJson.error_description || 'TikTok token exchange failed.');
      }
      accessToken = tJson.access_token;
      expiresInSec = tJson.expires_in;

      const meResp = await fetch(
        'https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name,avatar_url',
        {
          headers: { Authorization: `Bearer ${accessToken}` },
          signal: AbortSignal.timeout(6000),
        }
      );
      if (meResp.ok) {
        const me = (await meResp.json()) as {
          data?: { user?: { display_name?: string; avatar_url?: string } };
        };
        if (me.data?.user?.display_name) displayName = me.data.user.display_name;
        if (me.data?.user?.avatar_url) avatarUrl = me.data.user.avatar_url;
      }
      break;
    }

    case 'soundcloud': {
      const tResp = await fetch('https://secure.soundcloud.com/oauth/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          client_id: o.soundcloudClientId,
          client_secret: o.soundcloudClientSecret,
          redirect_uri: pending.redirectUri,
          code,
        }),
        signal: AbortSignal.timeout(8000),
      });
      const tJson = (await tResp.json()) as {
        access_token?: string;
        expires_in?: number;
        error_description?: string;
      };
      if (!tResp.ok || !tJson.access_token) {
        throw new Error(tJson.error_description || 'SoundCloud token exchange failed.');
      }
      accessToken = tJson.access_token;
      expiresInSec = tJson.expires_in;

      const meResp = await fetch('https://api.soundcloud.com/me', {
        headers: { Authorization: `OAuth ${accessToken}` },
        signal: AbortSignal.timeout(6000),
      });
      if (meResp.ok) {
        const me = (await meResp.json()) as {
          username?: string;
          full_name?: string;
          avatar_url?: string;
        };
        displayName = me.full_name || me.username || displayName;
        if (me.username) username = me.username;
        if (me.avatar_url) avatarUrl = me.avatar_url;
      }
      break;
    }
  }

  const now = Date.now();
  const entry: StoredTokenEntry = {
    provider,
    displayName,
    username,
    avatarUrl,
    connectedAt: now,
    accessToken,
    expiresAt: expiresInSec ? now + expiresInSec * 1000 : undefined,
  };

  session.tokens[provider] = entry;
  session.updatedAt = now;

  return {
    session,
    signedSessionToken: signValue(session.id),
    connection: {
      provider: entry.provider,
      displayName: entry.displayName,
      username: entry.username,
      avatarUrl: entry.avatarUrl,
      connectedAt: entry.connectedAt,
    },
  };
}

export function disconnectSocialProvider(
  session: SocialSessionData,
  provider: SocialProviderId
): void {
  delete session.tokens[provider];
  session.updatedAt = Date.now();
}
