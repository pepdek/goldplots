import { defineMiddleware } from 'astro:middleware';
import { env as cfEnv } from 'cloudflare:workers';
import { checkBasicAuth } from './lib/signing';
import { siteUrl, type AppEnv } from './lib/env';

const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
};

export const onRequest = defineMiddleware(async (ctx, next) => {
  if (ctx.isPrerendered) return next();

  const env = cfEnv as unknown as AppEnv;
  const path = ctx.url.pathname;
  const isAdmin = path === '/admin' || path.startsWith('/admin/') || path.startsWith('/api/admin/');

  if (isAdmin) {
    const ok = await checkBasicAuth(ctx.request.headers.get('authorization'), env.ADMIN_USERNAME || 'admin', env.ADMIN_PASSWORD ?? '');
    if (!ok) {
      return new Response('Authentication required', {
        status: 401,
        headers: { 'WWW-Authenticate': 'Basic realm="GoldPlots admin", charset="UTF-8"', 'Cache-Control': 'no-store' },
      });
    }
    if (ctx.request.method !== 'GET' && ctx.request.method !== 'HEAD') {
      // CSRF: admin POSTs must come from our own origin.
      const origin = ctx.request.headers.get('origin');
      const allowed = new Set([new URL(siteUrl(env)).origin, ctx.url.origin]);
      if (!origin || !allowed.has(origin)) return new Response('Forbidden', { status: 403 });
    }
  }

  const res = await next();
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) out.headers.set(k, v);
  if (isAdmin || path.startsWith('/c/') || path.startsWith('/api/') || path.startsWith('/checkout')) {
    out.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  if (isAdmin) out.headers.set('Cache-Control', 'no-store');
  return out;
});
