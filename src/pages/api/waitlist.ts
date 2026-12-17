import type { APIRoute } from 'astro';
import { env as cfEnv } from 'cloudflare:workers';
import { COPY } from '../../content/copy';
import { validateWaitlist } from '../../lib/validation';
import { upsertWaitlist } from '../../lib/db';
import type { AppEnv } from '../../lib/env';
import { json, wantsJson, errorPage, formToObject } from '../../lib/http';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const env = cfEnv as unknown as AppEnv;
  const asJson = wantsJson(request);
  let raw: Record<string, string>;
  try {
    raw = await formToObject(request);
  } catch {
    return asJson ? json({ error: COPY.errors.generic }, 400) : errorPage([COPY.errors.generic], '/waitlist', 400);
  }
  // Honeypot: real people never fill this hidden field. Pretend success.
  if (raw.website) return asJson ? json({ ok: true }) : Response.redirect(new URL('/waitlist/thanks', request.url), 303);

  const v = validateWaitlist(raw);
  if (!v.ok) return asJson ? json({ error: v.error }, 422) : errorPage([v.error], '/waitlist');
  try {
    await upsertWaitlist(env.DB, v.data, new Date().toISOString());
  } catch (e) {
    console.error('[waitlist]', e);
    return asJson ? json({ error: COPY.errors.generic }, 500) : errorPage([COPY.errors.generic], '/waitlist', 500);
  }
  return asJson ? json({ ok: true }) : Response.redirect(new URL('/waitlist/thanks', request.url), 303);
};
