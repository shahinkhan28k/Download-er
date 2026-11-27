import type { Request, Response } from 'express';
import { Router } from 'express';
import { runtimeAdminSettings } from '../config/env.ts';
import {
  buildAuthorizationUrl,
  completeOAuthCallback,
  disconnectSocialProvider,
  getOrCreateSocialSession,
  getProviderCatalog,
  getSafeSessionConnections,
  isValidSocialProvider,
  resolveSafeAppOrigin,
  setSocialSessionCookie,
} from '../services/socialAuthService.ts';

export const socialAuthRouter = Router();

function renderCallbackHtml(payload: Record<string, unknown>, isError = false): string {
  const safeJson = JSON.stringify(payload).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
  const titleText = isError ? 'Connection Failed' : 'Account Connected';
  const bodyText = isError
    ? 'Social account authorization could not be completed. You may close this window and retry.'
    : 'Social account connected to FlashDown. This window will close automatically.';

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${titleText} - FlashDown</title>
    <style>
      body{font-family:system-ui,-apple-system,sans-serif;background:#121212;color:#fff;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;text-align:center}
      .card{max-width:380px;background:#191919;border:1px solid #292929;border-radius:20px;padding:24px}
      h1{font-size:18px;margin:0 0 8px;color:${isError ? '#f87171' : '#FFD21F'}}
      p{font-size:13px;color:#ccc;line-height:1.5;margin:0}
    </style>
  </head>
  <body>
    <div class="card">
      <h1>${titleText}</h1>
      <p>${bodyText}</p>
    </div>
    <script>
      (function () {
        var payload = ${safeJson};
        try {
          if (window.opener && typeof window.opener.postMessage === 'function') {
            window.opener.postMessage(payload, '*');
            window.close();
          }
        } catch (e) {}
      })();
    </script>
  </body>
</html>`;
}

function hasValidOriginOrHeader(req: Request): boolean {
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') return true;
  const origin = req.headers.origin;
  const reqHost = typeof req.headers.host === 'string' ? req.headers.host : '';
  if (
    typeof origin === 'string' &&
    (/^(https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?|(capacitor|ionic|app):\/\/localhost|https:\/\/download-er-com\.onrender\.com|https:\/\/[a-z0-9-]+\.onrender\.com|https:\/\/ais-(dev|pre)-[a-z0-9-]+\.run\.app)$/i.test(
      origin
    ) ||
      origin === runtimeAdminSettings.liveHostingUrl ||
      (reqHost && origin === `https://${reqHost}`))
  ) {
    return true;
  }
  return false;
}

socialAuthRouter.get('/session', (req, res) => {
  const { session, signedToken } = getOrCreateSocialSession(req, res);
  res.json({
    sessionToken: signedToken,
    providers: getProviderCatalog(),
    connections: getSafeSessionConnections(session),
  });
});

socialAuthRouter.get('/:provider/url', (req, res) => {
  const provider = req.params.provider;
  if (!isValidSocialProvider(provider)) {
    res.status(404).json({ error: 'Unsupported social provider.' });
    return;
  }

  const requestedOrigin = typeof req.query.origin === 'string' ? req.query.origin : undefined;
  const appOrigin = resolveSafeAppOrigin(req, requestedOrigin);
  const { session, signedToken } = getOrCreateSocialSession(req, res);
  const result = buildAuthorizationUrl(provider, session.id, appOrigin);

  res.json({
    ...result,
    sessionToken: signedToken,
  });
});

async function handleOAuthCallback(req: Request, res: Response): Promise<void> {
  const provider = req.params.provider;
  if (!isValidSocialProvider(provider)) {
    res.status(404).send(
      renderCallbackHtml(
        {
          type: 'FLASHDOWN_SOCIAL_AUTH',
          success: false,
          error: 'Unsupported social provider.',
        },
        true
      )
    );
    return;
  }

  const errParam = typeof req.query.error_description === 'string'
    ? req.query.error_description
    : typeof req.query.error === 'string'
      ? req.query.error
      : '';
  const code = typeof req.query.code === 'string' ? req.query.code : '';
  const state = typeof req.query.state === 'string' ? req.query.state : '';

  if (errParam || !code || !state) {
    res.status(400).send(
      renderCallbackHtml(
        {
          type: 'FLASHDOWN_SOCIAL_AUTH',
          provider,
          success: false,
          error: errParam || 'Authorization was canceled or missing parameters.',
        },
        true
      )
    );
    return;
  }

  try {
    const result = await completeOAuthCallback(provider, code, state);
    setSocialSessionCookie(res, result.signedSessionToken);
    res.send(
      renderCallbackHtml(
        {
          type: 'FLASHDOWN_SOCIAL_AUTH',
          provider,
          success: true,
          sessionToken: result.signedSessionToken,
          connection: result.connection,
          connections: getSafeSessionConnections(result.session),
        },
        false
      )
    );
  } catch (err) {
    res.status(400).send(
      renderCallbackHtml(
        {
          type: 'FLASHDOWN_SOCIAL_AUTH',
          provider,
          success: false,
          error: err instanceof Error ? err.message : 'OAuth login failed.',
        },
        true
      )
    );
  }
}

socialAuthRouter.get('/:provider/callback', (req, res) => {
  void handleOAuthCallback(req, res);
});

socialAuthRouter.get('/:provider/callback/', (req, res) => {
  void handleOAuthCallback(req, res);
});

socialAuthRouter.delete('/:provider', (req, res) => {
  if (!hasValidOriginOrHeader(req)) {
    res.status(403).json({ error: 'Cross-origin request rejected.' });
    return;
  }

  const provider = req.params.provider;
  if (!isValidSocialProvider(provider)) {
    res.status(404).json({ error: 'Unsupported social provider.' });
    return;
  }

  const { session, signedToken } = getOrCreateSocialSession(req, res);
  disconnectSocialProvider(session, provider);
  res.json({
    sessionToken: signedToken,
    connections: getSafeSessionConnections(session),
  });
});
