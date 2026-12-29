// Stripe Checkout (hosted) and webhook handling.
import Stripe from 'stripe';
import { COPY, fill } from '../content/copy';
import { disclaimerText } from '../components/disclaimer/text';
import { CURRENCY, PAYDIRT, PRICES, PRINT_COUNTRIES } from '../config/site';
import type { OrderInput } from './validation';
import type { NewOrder } from './db';
import { fulfillSession, type Deps } from './fulfill';
import { markRefundedByPaymentIntent, getCart } from './db';

export function createStripe(secretKey: string): Stripe {
  if (!secretKey) throw new Error('STRIPE_SECRET_KEY is not set');
  return new Stripe(secretKey, { httpClient: Stripe.createFetchHttpClient(), maxNetworkRetries: 2 });
}

export const MAX_CART_ITEMS = 10;

export interface CartRecord {
  items: OrderInput[];
  dispatches: boolean;
}

export function checkoutParams(
  items: OrderInput[],
  opts: { siteUrl: string; cartId: string; shippingRateId?: string; claimHolder?: string },
): Stripe.Checkout.SessionCreateParams {
  if (!items.length) throw new Error('Cart is empty');
  if (items.length > MAX_CART_ITEMS) throw new Error(`Cart has more than ${MAX_CART_ITEMS} items`);
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
  for (const item of items) {
    lineItems.push({
      quantity: 1,
      price_data: {
        currency: CURRENCY,
        unit_amount: PRICES[item.edition],
        product_data: {
          name: COPY.stripe.productName[item.edition],
          description: fill(COPY.stripe.itemDescription, { name: item.recipientName }),
        },
      },
    });
    if (item.paydirt) {
      if (PAYDIRT.priceCents == null) throw new Error('Paydirt price is not configured');
      lineItems.push({ quantity: 1, price_data: { currency: CURRENCY, unit_amount: PAYDIRT.priceCents, product_data: { name: COPY.stripe.paydirtName } } });
    }
  }

  const needsShipping = items.some((i) => i.edition === 'print' || i.paydirt);
  if (needsShipping && !opts.shippingRateId) throw new Error('STRIPE_SHIPPING_RATE_ID is not set');

  return {
    mode: 'payment',
    line_items: lineItems,
    client_reference_id: opts.cartId,
    metadata: { cart_id: opts.cartId, item_count: String(items.length) },
    payment_intent_data: { metadata: { cart_id: opts.cartId } },
    success_url: `${opts.siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${opts.siteUrl}/cart?cancelled=1`,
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

/** Map a completed Checkout Session plus its frozen cart to one new row per certificate. */
export function ordersFromSession(s: Stripe.Checkout.Session, cart: CartRecord, now: Date): NewOrder[] {
  const buyerEmail = s.customer_details?.email ?? s.customer_email ?? '';
  if (!buyerEmail) throw new Error(`Session ${s.id} has no customer email`);
  if (!cart.items.length) throw new Error(`Session ${s.id} has an empty cart`);
  // Newer API versions put shipping under collected_information.
  const shipping = (s as any).collected_information?.shipping_details ?? (s as any).shipping_details ?? null;
  const paymentIntent = typeof s.payment_intent === 'string' ? s.payment_intent : (s.payment_intent?.id ?? null);
  return cart.items.map((item, i) => {
    const gift = item.gift && !!item.recipientEmail;
    return {
      id: crypto.randomUUID(),
      sessionId: s.id,
      itemIndex: i,
      paymentIntent,
      edition: item.edition,
      buyerEmail: buyerEmail.toLowerCase(),
      recipientName: item.recipientName,
      message: item.message,
      occasion: item.occasion || 'none',
      dedication: item.dedication,
      commemoratedDate: item.commemoratedDate || null,
      recipientEmail: gift ? item.recipientEmail : null,
      deliveryDate: gift ? item.deliveryDate || null : null,
      dispatches: cart.dispatches,
      paydirt: item.paydirt,
      paydirtWaitlist: item.paydirtWaitlist,
      amountTotal: PRICES[item.edition] + (item.paydirt && PAYDIRT.priceCents ? PAYDIRT.priceCents : 0),
      currency: s.currency ?? CURRENCY,
      shippingJson: item.edition === 'print' && shipping ? JSON.stringify(shipping) : null,
      createdAt: now.toISOString(),
    };
  });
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
      const cartId = s.metadata?.cart_id;
      if (!cartId) throw new Error(`Session ${s.id} has no cart_id`);
      const row = await getCart(deps.db, cartId);
      if (!row) throw new Error(`Cart ${cartId} for session ${s.id} not found`);
      const cart: CartRecord = { items: JSON.parse(row.items_json), dispatches: row.dispatches_opt_in === 1 };
      const { orders, created } = await fulfillSession(deps, ordersFromSession(s, cart, deps.now()));
      return `${created ? 'created' : 'existing'} certificates ${orders.map((o) => o.certificate_number).join(',')}`;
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
