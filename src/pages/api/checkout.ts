import type { APIRoute } from 'astro';
import { env as cfEnv } from 'cloudflare:workers';
import { COPY } from '../../content/copy';
import { FLAGS, CLAIM } from '../../config/site';
import { todayPacific } from '../../lib/dates';
import { createStripe, checkoutParams } from '../../lib/stripe';
import { validateCart } from '../../lib/cart';
import { createCart } from '../../lib/db';
import { siteUrl, type AppEnv } from '../../lib/env';
import { json } from '../../lib/http';

export const prerender = false;

// Body: { items: [ {edition, recipient_name, message, ...}, ... ], dispatches: boolean }
export const POST: APIRoute = async ({ request }) => {
  const env = cfEnv as unknown as AppEnv;
  // Hard stop: no checkout is reachable while SALES_OPEN is false.
  if (!FLAGS.SALES_OPEN) return json({ error: COPY.errors.salesClosed }, 403);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: COPY.errors.generic }, 400);
  }
  const cart = validateCart(body, { today: todayPacific(), shippingRateId: env.STRIPE_SHIPPING_RATE_ID });
  if (!cart.ok) return json({ error: cart.error ?? COPY.errors.cartInvalid, itemErrors: cart.itemErrors }, 422);

  try {
    const cartId = crypto.randomUUID();
    await createCart(env.DB, cartId, JSON.stringify(cart.items), cart.dispatches, new Date().toISOString());
    const stripe = createStripe(env.STRIPE_SECRET_KEY ?? '');
    const session = await stripe.checkout.sessions.create(
      checkoutParams(cart.items, { siteUrl: siteUrl(env), cartId, shippingRateId: env.STRIPE_SHIPPING_RATE_ID, claimHolder: CLAIM.holderLegalName }),
    );
    if (!session.url) throw new Error('Stripe returned no session URL');
    return json({ url: session.url });
  } catch (e) {
    console.error('[checkout]', e);
    return json({ error: COPY.errors.generic }, 502);
  }
};
