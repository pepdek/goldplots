import type { APIRoute } from 'astro';
import { env as cfEnv } from 'cloudflare:workers';
import { COPY } from '../../content/copy';
import { FLAGS } from '../../config/site';
import { todayPacific } from '../../lib/dates';
import { validateItem } from '../../lib/cart';
import type { AppEnv } from '../../lib/env';
import { json } from '../../lib/http';

export const prerender = false;

// Validates one personalized certificate before it goes into the cart, so errors
// (banned words, characters the PDF can't print, bad dates) show on the product page.
export const POST: APIRoute = async ({ request }) => {
  const env = cfEnv as unknown as AppEnv;
  if (!FLAGS.SALES_OPEN) return json({ error: COPY.errors.salesClosed }, 403);
  let raw: Record<string, unknown>;
  try {
    raw = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: COPY.errors.generic }, 400);
  }
  const r = validateItem(raw, { today: todayPacific(), shippingRateId: env.STRIPE_SHIPPING_RATE_ID });
  return r.ok ? json({ ok: true, item: r.data }) : json({ errors: r.errors }, 422);
};
