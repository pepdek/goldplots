import type { APIRoute } from 'astro';
import { env as cfEnv } from 'cloudflare:workers';
import { COPY } from '../../content/copy';
import { FLAGS, PAYDIRT, CLAIM } from '../../config/site';
import { validateOrderInput } from '../../lib/validation';
import { todayPacific } from '../../lib/dates';
import { createStripe, checkoutParams } from '../../lib/stripe';
import { siteUrl, type AppEnv } from '../../lib/env';
import { json, wantsJson, errorPage, formToObject } from '../../lib/http';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const env = cfEnv as unknown as AppEnv;
  const asJson = wantsJson(request);

  // Hard stop: no checkout is reachable while SALES_OPEN is false.
  if (!FLAGS.SALES_OPEN) {
    return asJson ? json({ errors: { form: COPY.errors.salesClosed } }, 403) : Response.redirect(new URL('/waitlist', request.url), 303);
  }

  let raw: Record<string, string>;
  try {
    raw = await formToObject(request);
  } catch {
    return asJson ? json({ errors: { form: COPY.errors.generic } }, 400) : errorPage([COPY.errors.generic], '/checkout', 400);
  }

  const result = validateOrderInput(raw, {
    today: todayPacific(),
    printAvailable: !!env.STRIPE_SHIPPING_RATE_ID,
    paydirtAvailable: FLAGS.PAYDIRT_ENABLED && PAYDIRT.priceCents != null && !!env.STRIPE_SHIPPING_RATE_ID,
  });
  if (!result.ok) {
    return asJson ? json({ errors: result.errors }, 422) : errorPage(Object.values(result.errors) as string[], '/checkout');
  }

  try {
    const stripe = createStripe(env.STRIPE_SECRET_KEY ?? '');
    const session = await stripe.checkout.sessions.create(
      checkoutParams(result.data, { siteUrl: siteUrl(env), shippingRateId: env.STRIPE_SHIPPING_RATE_ID, claimHolder: CLAIM.holderLegalName }),
    );
    if (!session.url) throw new Error('Stripe returned no session URL');
    return asJson ? json({ url: session.url }) : Response.redirect(session.url, 303);
  } catch (e) {
    console.error('[checkout]', e);
    return asJson ? json({ errors: { form: COPY.errors.generic } }, 502) : errorPage([COPY.errors.generic], '/checkout', 502);
  }
};
