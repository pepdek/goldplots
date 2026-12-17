import type { APIRoute } from 'astro';
import type Stripe from 'stripe';
import { env as cfEnv } from 'cloudflare:workers';
import { createStripe, verifyStripeEvent, handleStripeEvent } from '../../../lib/stripe';
import { makeDeps, type AppEnv } from '../../../lib/env';

export const prerender = false;

// Stripe webhook. Configure in Stripe for: checkout.session.completed,
// checkout.session.async_payment_succeeded, charge.refunded.
// Idempotent: replays never create a second order, number, PDF or email.
// Returns 500 on processing errors so Stripe retries; the pipeline resumes where it stopped.
export const POST: APIRoute = async ({ request }) => {
  const env = cfEnv as unknown as AppEnv;
  const raw = await request.text();
  let event: Stripe.Event;
  try {
    const stripe = createStripe(env.STRIPE_SECRET_KEY ?? '');
    event = await verifyStripeEvent(stripe, raw, request.headers.get('stripe-signature'), env.STRIPE_WEBHOOK_SECRET ?? '');
  } catch (e) {
    console.warn('[webhook] signature verification failed', e);
    return new Response('Invalid signature', { status: 400 });
  }
  try {
    const result = await handleStripeEvent(makeDeps(env), event);
    console.log(`[webhook] ${event.id} ${event.type}: ${result}`);
    return new Response('ok', { status: 200 });
  } catch (e) {
    console.error(`[webhook] ${event.id} ${event.type} failed`, e);
    return new Response('Processing failed', { status: 500 });
  }
};
