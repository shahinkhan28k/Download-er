import type { Request } from 'express';
import { envConfig, runtimeAdminSettings } from './env.ts';

export type SocialProviderId =
  | 'facebook'
  | 'youtube'
  | 'twitter'
  | 'instagram'
  | 'tiktok'
  | 'soundcloud';

export const SOCIAL_PROVIDER_IDS: SocialProviderId[] = [
  'facebook',
  'youtube',
  'twitter',
  'instagram',
  'tiktok',
  'soundcloud',
];

const HOST_HEADER_PATTERN = /^[a-z0-9.-]+(:\d{1,5})?$/i;
const LOCALHOST_HOST_PATTERN = /^(localhost|127\.0\.0\.1)(:\d{1,5})?$/i;
const TRUSTED_CLOUD_ORIGIN_PATTERN =
  /^(https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.run\.app|https:\/\/[a-z0-9-]+\.(web\.app|firebaseapp\.com)|https:\/\/[a-z0-9-]+\.onrender\.com|https?:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?)$/i;
const CAPACITOR_ORIGIN_PATTERN = /^(capacitor|ionic|app):\/\/localhost$/i;

export function isLocalhostOrigin(origin: string): boolean {
  try {
    const parsed = new URL(origin);
    return LOCALHOST_HOST_PATTERN.test(parsed.host);
  } catch {
    return false;
  }
}

export function isEphemeralPreviewOrigin(origin: string): boolean {
  return /^https?:\/\/ais-(dev|pre)-[a-z0-9-]+(\.[a-z0-9-]+)?\.run\.app$/i.test(
    origin.trim()
  );
}

export function normalizeOrigin(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';

  if (CAPACITOR_ORIGIN_PATTERN.test(trimmed)) {
    return trimmed.toLowerCase();
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return '';
    }
    const isLocal = LOCALHOST_HOST_PATTERN.test(parsed.host);
    if (!isLocal && parsed.protocol !== 'https:') {
      return '';
    }
    return parsed.origin;
  } catch {
    return '';
  }
}

export function getConfiguredProductionOrigin(): string {
  const adminOrigin = normalizeOrigin(runtimeAdminSettings.liveHostingUrl);
  if (adminOrigin) return adminOrigin;
  const envOrigin = normalizeOrigin(envConfig.appUrl);
  if (envOrigin) return envOrigin;
  return '';
}

export function deriveRequestOrigin(req: Request): string {
  const forwardedHostRaw = req.headers['x-forwarded-host'];
  const hostRaw =
    typeof forwardedHostRaw === 'string' && forwardedHostRaw.trim()
      ? forwardedHostRaw.split(',')[0].trim()
      : typeof req.headers.host === 'string'
        ? req.headers.host.trim()
        : '';

  if (!hostRaw || !HOST_HEADER_PATTERN.test(hostRaw)) {
    return '';
  }

  if (LOCALHOST_HOST_PATTERN.test(hostRaw)) {
    const protoHeader =
      typeof req.headers['x-forwarded-proto'] === 'string'
        ? req.headers['x-forwarded-proto'].split(',')[0].trim().toLowerCase()
        : req.protocol;
    const proto = protoHeader === 'https' ? 'https' : 'http';
    return `${proto}://${hostRaw}`;
  }

  return `https://${hostRaw}`;
}

export function isTrustedAppOrigin(req: Request, rawOrigin?: string | null): boolean {
  if (!rawOrigin || typeof rawOrigin !== 'string') return false;
  const trimmed = rawOrigin.trim().replace(/\/+$/, '');
  if (!trimmed) return false;

  if (CAPACITOR_ORIGIN_PATTERN.test(trimmed)) {
    return true;
  }

  const normalized = normalizeOrigin(trimmed);
  if (!normalized) return false;

  const envOrigin = normalizeOrigin(envConfig.appUrl);
  const adminOrigin = normalizeOrigin(runtimeAdminSettings.liveHostingUrl);
  const requestOrigin = deriveRequestOrigin(req);

  if (envOrigin && normalized === envOrigin) return true;
  if (adminOrigin && normalized === adminOrigin) return true;
  if (requestOrigin && normalized === requestOrigin) return true;

  return TRUSTED_CLOUD_ORIGIN_PATTERN.test(normalized);
}

export function resolveCanonicalOrigin(req: Request, requestedOrigin?: string): string {
  const requestOrigin = deriveRequestOrigin(req);
  const requestIsPublic = Boolean(requestOrigin && !isLocalhostOrigin(requestOrigin));

  const normalizedRequested = normalizeOrigin(requestedOrigin);
  if (
    normalizedRequested &&
    !CAPACITOR_ORIGIN_PATTERN.test(normalizedRequested) &&
    !(requestIsPublic && isLocalhostOrigin(normalizedRequested)) &&
    isTrustedAppOrigin(req, normalizedRequested)
  ) {
    return normalizedRequested;
  }

  const headerOrigin = typeof req.headers.origin === 'string' ? req.headers.origin : '';
  const normalizedHeader = normalizeOrigin(headerOrigin);
  if (
    normalizedHeader &&
    !CAPACITOR_ORIGIN_PATTERN.test(normalizedHeader) &&
    !(requestIsPublic && isLocalhostOrigin(normalizedHeader)) &&
    isTrustedAppOrigin(req, normalizedHeader)
  ) {
    return normalizedHeader;
  }

  if (requestIsPublic) {
    return requestOrigin;
  }

  const configuredOrigin = getConfiguredProductionOrigin();
  if (configuredOrigin) {
    return configuredOrigin;
  }

  return requestOrigin;
}

export function buildOAuthCallbackUrl(provider: SocialProviderId, origin: string): string {
  const normalized = normalizeOrigin(origin);
  if (!normalized) {
    return `/api/social-auth/${provider}/callback`;
  }
  return `${normalized}/api/social-auth/${provider}/callback`;
}

export function getAllOAuthCallbackUrls(origin: string): Record<SocialProviderId, string> {
  return SOCIAL_PROVIDER_IDS.reduce(
    (acc, provider) => {
      acc[provider] = buildOAuthCallbackUrl(provider, origin);
      return acc;
    },
    {} as Record<SocialProviderId, string>
  );
}
