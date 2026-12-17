// Stripe Checkout (hosted) and webhook handling.
import Stripe from 'stripe';
import { COPY } from '../content/copy';
import { disclaimerText } from '../components/disclaimer/text';
import { CURRENCY, PAYDIRT, PRICES, PRINT_COUNTRIES } from '../config/site';
import type { OrderInput } from './validation';
import type { NewOrder } from './db';
import { fulfillOrder, type Deps } from './fulfill';
import { markRefundedByPaymentIntent } from './db';

export function createStripe(secretKey: string): Stripe {
  if (!secretKey) throw new Error('STRIPE_SECRET_KEY is not set');
  return new Stripe(secretKey, { httpClient: Stripe.createFetchHttpClient(), maxNetworkRetries: 2 });
}

export function checkoutParams(
  input: OrderInput,
  opts: { siteUrl: string; shippingRateId?: string; claimHolder?: string },
): Stripe.Checkout.SessionCreateParams {
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [
    {
      quantity: 1,
      price_data: {
        currency: CURRENCY,
        unit_amount: PRICES[input.edition],
        product_data: { name: COPY.stripe.productName[input.edition], description: COPY.stripe.productDescription },
      },
    },
  ];
  if (input.paydirt) {
    if (PAYDIRT.priceCents == null) throw new Error('Paydirt price is not configured');
    lineItems.push({ quantity: 1, price_data: { currency: CURRENCY, unit_amount: PAYDIRT.priceCents, product_data: { name: COPY.stripe.paydirtName } } });
  }

  const metadata: Record<string, string> = {
    edition: input.edition,
    recipient_name: input.recipientName,
    message: input.message,
    occasion: input.occasion,
    dedication: input.dedication,
    commemorated_date: input.commemoratedDate,
    gift: input.gift ? '1' : '0',
    recipient_email: input.recipientEmail,
    delivery_date: input.deliveryDate,
    dispatches: input.dispatches ? '1' : '0',
    paydirt: input.paydirt ? '1' : '0',
    paydirt_waitlist: input.paydirtWaitlist ? '1' : '0',
  };

  const needsShipping = input.edition === 'print' || input.paydirt;
  if (needsShipping && !opts.shippingRateId) throw new Error('STRIPE_SHIPPING_RATE_ID is not set');

  return {
    mode: 'payment',
    line_items: lineItems,
    metadata,
    payment_intent_data: { metadata: { edition: input.edition } },
    success_url: `${opts.siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${opts.siteUrl}/checkout?edition=${input.edition}&cancelled=1`,
    allow_promotion_codes: false,
    // The required disclaimer, shown on Stripe's hosted page above the Pay button.
    custom_text: { submit: { message: disclaimerText(opts.claimHolder) } },
    ...(needsShipping
      ? {
          shipping_address_collection: { allowed_countries: [...PRINT_COUNTRIES] },
          shipping_options: [{ shipping_rate: opts.shippingRateId! }],
        }
      : {}),
  };
}

/** Map a completed Checkout Session to a new order row. */
export function orderFromSession(s: Stripe.Checkout.Session, now: Date): NewOrder {
  const m = s.metadata ?? {};
  const buyerEmail = s.customer_details?.email ?? s.customer_email ?? '';
  if (!buyerEmail) throw new Error(`Session ${s.id} has no customer email`);
  if (m.edition !== 'digital' && m.edition !== 'print') throw new Error(`Session ${s.id} has no valid edition`);
  // Newer API versions put shipping under collected_information.
  const shipping = (s as any).collected_information?.shipping_details ?? (s as any).shipping_details ?? null;
  const gift = m.gift === '1' && !!m.recipient_email;
  return {
    id: crypto.randomUUID(),
    sessionId: s.id,
    paymentIntent: typeof s.payment_intent === 'string' ? s.payment_intent : (s.payment_intent?.id ?? null),
    edition: m.edition,
    buyerEmail: buyerEmail.toLowerCase(),
    recipientName: m.recipient_name ?? '',
    message: m.message ?? '',
    occasion: m.occasion || 'none',
    dedication: m.dedication === 'honor' || m.dedication === 'memory' ? m.dedication : 'presented',
    commemoratedDate: /^\d{4}-\d{2}-\d{2}$/.test(m.commemorated_date ?? '') ? m.commemorated_date : null,
    recipientEmail: gift ? m.recipient_email : null,
    deliveryDate: gift ? m.delivery_date || null : null,
    dispatches: m.dispatches === '1',
    paydirt: m.paydirt === '1',
    paydirtWaitlist: m.paydirt_waitlist === '1',
    amountTotal: s.amount_total ?? null,
    currency: s.currency ?? null,
    shippingJson: shipping ? JSON.stringify(shipping) : null,
    createdAt: now.toISOString(),
  };
}

export async function verifyStripeEvent(stripe: Stripe, rawBody: string, signature: string | null, secret: string): Promise<Stripe.Event> {
  if (!signature) throw new Error('Missing Stripe-Signature header');
  if (!secret) throw new Error('STRIPE_WEBHOOK_SECRET is not set');
  return stripe.webhooks.constructEventAsync(rawBody, signature, secret, undefined, Stripe.createSubtleCryptoProvider());
}

export async function handleStripeEvent(deps: Deps, event: Stripe.Event): Promise<string> {
  switch (event.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded': {
      const s = event.data.object as Stripe.Checkout.Session;
      if (s.payment_status !== 'paid') return 'ignored: not paid yet';
      const { order, created } = await fulfillOrder(deps, orderFromSession(s, deps.now()));
      return `${created ? 'created' : 'existing'} certificate ${order.certificate_number}`;
    }
    case 'charge.refunded': {
      const ch = event.data.object as Stripe.Charge;
      const pi = typeof ch.payment_intent === 'string' ? ch.payment_intent : ch.payment_intent?.id;
      if (!ch.refunded || !pi) return 'ignored: partial refund or no payment intent';
      const r = await markRefundedByPaymentIntent(deps.db, pi, deps.now().toISOString());
      return `refunded ${r.meta.changes}`;
    }
    default:
      return `ignored: ${event.type}`;
  }
}
