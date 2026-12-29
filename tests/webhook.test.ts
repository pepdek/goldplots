import { describe, it, expect } from 'vitest';
import { createStripe, verifyStripeEvent, handleStripeEvent, checkoutParams } from '../src/lib/stripe';
import { deliverDueGifts } from '../src/lib/fulfill';
import { createCart } from '../src/lib/db';
import type { OrderInput } from '../src/lib/validation';
import { makeTestDeps } from './helpers/deps';
import { DISCLAIMER } from '../src/components/disclaimer/text';
import { readBuildFlags } from '../build-flags.mjs';

const stripe = createStripe('sk_test_dummy_key_for_tests');
const WHSEC = 'whsec_test_secret_for_unit_tests';

const item = (over: Partial<OrderInput> = {}): OrderInput => ({
  edition: 'digital',
  recipientName: 'Sam Rivera',
  message: 'Happy birthday from the Klondike.',
  occasion: 'none',
  dedication: 'presented',
  commemoratedDate: '',
  gift: false,
  recipientEmail: '',
  deliveryDate: '',
  dispatches: false,
  paydirt: false,
  paydirtWaitlist: false,
  ...over,
});

async function seedCart(db: any, cartId: string, items: OrderInput[], dispatches = true) {
  await createCart(db, cartId, JSON.stringify(items), dispatches, '2026-12-16T20:00:00Z');
}

function sessionEvent(id: string, sessionId: string, cartId: string, extra: Record<string, unknown> = {}) {
  return {
    id,
    object: 'event',
    type: 'checkout.session.completed',
    api_version: '2026-01-01',
    created: 1765900000,
    data: {
      object: {
        id: sessionId,
        object: 'checkout.session',
        payment_status: 'paid',
        payment_intent: `pi_${sessionId}`,
        amount_total: 2900,
        currency: 'usd',
        customer_details: { email: 'Buyer@Example.com' },
        metadata: { cart_id: cartId, item_count: '1' },
        ...extra,
      },
    },
  };
}

async function signedDelivery(event: object) {
  const payload = JSON.stringify(event);
  const header = stripe.webhooks.generateTestHeaderString({ payload, secret: WHSEC });
  return verifyStripeEvent(stripe, payload, header, WHSEC);
}

describe('Stripe webhook', () => {
  it('rejects a bad signature', async () => {
    const payload = JSON.stringify(sessionEvent('evt_bad', 'cs_bad', 'cart_bad'));
    await expect(verifyStripeEvent(stripe, payload, 't=1,v1=deadbeef', WHSEC)).rejects.toThrow();
  });

  it('is idempotent: the same event delivered three times makes one order, one number, one PDF, one email', async () => {
    const { deps, db, puts, sent } = makeTestDeps();
    await seedCart(db, 'cart_1', [item()]);
    const ev = await signedDelivery(sessionEvent('evt_1', 'cs_test_1', 'cart_1'));
    const r1 = await handleStripeEvent(deps, ev);
    const r2 = await handleStripeEvent(deps, ev);
    const r3 = await handleStripeEvent(deps, await signedDelivery(sessionEvent('evt_1_retry', 'cs_test_1', 'cart_1')));

    expect(r1).toBe('created certificates 1');
    expect(r2).toBe('existing certificates 1');
    expect(r3).toBe('existing certificates 1');
    const count = await db.prepare('SELECT COUNT(*) AS n FROM orders').first<{ n: number }>();
    const counter = await db.prepare('SELECT last_number FROM certificate_counter').first<{ last_number: number }>();
    expect(count!.n).toBe(1);
    expect(counter!.last_number).toBe(1);
    expect(puts).toEqual(['certificates/000001.pdf']);
    expect(sent).toHaveLength(1);
    expect(sent[0].to).toBe('buyer@example.com');
    expect(sent[0].subject).toContain('000001');
  });

  it('a cart of three makes three sequential certificates, three PDFs and ONE confirmation email', async () => {
    const { deps, db, puts, sent } = makeTestDeps();
    await seedCart(db, 'cart_3', [item({ recipientName: 'Ann' }), item({ recipientName: 'Ben', edition: 'print' }), item({ recipientName: 'Cy', dedication: 'memory', commemoratedDate: '1941-05-09' })]);
    const ev = await signedDelivery(sessionEvent('evt_3', 'cs_three', 'cart_3'));
    expect(await handleStripeEvent(deps, ev)).toBe('created certificates 1,2,3');
    expect(await handleStripeEvent(deps, ev)).toBe('existing certificates 1,2,3');
    const rows = (await db.prepare('SELECT certificate_number, item_index, recipient_name, edition, dedication, commemorated_date, dispatches_opt_in, print_status FROM orders ORDER BY item_index').all<any>()).results;
    expect(rows.map((r: any) => [r.certificate_number, r.item_index, r.recipient_name])).toEqual([[1, 0, 'Ann'], [2, 1, 'Ben'], [3, 2, 'Cy']]);
    expect(rows[1].print_status).toBe('awaiting_provider');
    expect(rows[2].dedication).toBe('memory');
    expect(rows[2].commemorated_date).toBe('1941-05-09');
    expect(rows.every((r: any) => r.dispatches_opt_in === 1)).toBe(true);
    expect(puts).toEqual(['certificates/000001.pdf', 'certificates/000002.pdf', 'certificates/000003.pdf']);
    expect(sent).toHaveLength(1);
    expect(sent[0].subject).toBe('Your 3 Commemorative Certificates');
    for (const n of ['000001', '000002', '000003']) expect(sent[0].text).toContain(n);
  });

  it('resumes after a failure without duplicating work', async () => {
    const { deps, db, puts, sent } = makeTestDeps({ failEmails: 1 });
    await seedCart(db, 'cart_2', [item()]);
    const ev = await signedDelivery(sessionEvent('evt_2', 'cs_test_2', 'cart_2'));
    await expect(handleStripeEvent(deps, ev)).rejects.toThrow('simulated email outage');
    await handleStripeEvent(deps, ev);
    const order = await db.prepare('SELECT * FROM orders').first<any>();
    expect(order.certificate_number).toBe(1);
    expect(order.email_sent_at).toBeTruthy();
    expect(puts).toHaveLength(1);
    expect(sent).toHaveLength(1);
  });

  it('fails loudly (so Stripe retries) when the cart is missing', async () => {
    const { deps } = makeTestDeps();
    await expect(handleStripeEvent(deps, await signedDelivery(sessionEvent('evt_m', 'cs_missing', 'cart_nope')))).rejects.toThrow(/not found/);
  });

  it('ignores unpaid sessions until async payment succeeds', async () => {
    const { deps, db } = makeTestDeps();
    await seedCart(db, 'cart_u', [item()]);
    const ev = await signedDelivery(sessionEvent('evt_u', 'cs_test_u', 'cart_u', { payment_status: 'unpaid' }));
    expect(await handleStripeEvent(deps, ev)).toMatch(/not paid/);
    expect((await db.prepare('SELECT COUNT(*) AS n FROM orders').first<{ n: number }>())!.n).toBe(0);
  });

  it('sends a same-day gift immediately and schedules a future one for the cron', async () => {
    const { deps, db, sent } = makeTestDeps({ now: new Date('2026-12-16T20:00:00Z') });
    await seedCart(db, 'cart_g', [
      item({ gift: true, recipientEmail: 'dad@example.com', deliveryDate: '2026-12-16' }),
      item({ gift: true, recipientEmail: 'pop@example.com', deliveryDate: '2027-06-20', occasion: 'fathers_day' }),
    ]);
    await handleStripeEvent(deps, await signedDelivery(sessionEvent('evt_g', 'cs_gifts', 'cart_g')));
    expect(sent.map((m) => m.to)).toEqual(['dad@example.com', 'buyer@example.com']);
    expect(sent[1].text).toContain('June 20, 2027');

    expect(await deliverDueGifts(deps)).toEqual({ sent: 0, failed: 0 });
    deps.now = () => new Date('2027-06-20T16:00:00Z');
    expect(await deliverDueGifts(deps)).toEqual({ sent: 1, failed: 0 });
    expect(await deliverDueGifts(deps)).toEqual({ sent: 0, failed: 0 });
    expect(sent.at(-1)!.to).toBe('pop@example.com');
  });

  it('marks every certificate in an order refunded on charge.refunded and skips scheduled gifts', async () => {
    const { deps, db, sent } = makeTestDeps();
    await seedCart(db, 'cart_r', [item({ gift: true, recipientEmail: 'x@example.com', deliveryDate: '2027-01-10' }), item()]);
    await handleStripeEvent(deps, await signedDelivery(sessionEvent('evt_r', 'cs_refund', 'cart_r')));
    const refund = await signedDelivery({
      id: 'evt_refund', object: 'event', type: 'charge.refunded', api_version: '2026-01-01', created: 1765900001,
      data: { object: { id: 'ch_1', object: 'charge', refunded: true, payment_intent: 'pi_cs_refund' } },
    });
    expect(await handleStripeEvent(deps, refund)).toBe('refunded 2');
    const statuses = (await db.prepare('SELECT status FROM orders').all<{ status: string }>()).results.map((r) => r.status);
    expect(statuses).toEqual(['refunded', 'refunded']);
    deps.now = () => new Date('2027-01-10T16:00:00Z');
    const before = sent.length;
    expect(await deliverDueGifts(deps)).toEqual({ sent: 0, failed: 0 });
    expect(sent.length).toBe(before);
  });
});

describe('Checkout session params', () => {
  const opts = { siteUrl: 'https://goldplots.test', cartId: 'cart_x', claimHolder: '[CLAIM HOLDER LEGAL NAME]' };

  it('shows the disclaimer on the hosted Stripe page and charges per certificate', () => {
    const p = checkoutParams([item(), item({ recipientName: 'Ben' })], opts);
    const submit = p.custom_text?.submit as { message: string };
    expect(submit.message).toBe(DISCLAIMER);
    expect(submit.message.length).toBeLessThanOrEqual(1200);
    expect(p.line_items!.map((l) => l.price_data!.unit_amount)).toEqual([2900, 2900]);
    expect(p.line_items![1].price_data!.product_data!.description).toContain('For Ben');
    expect(p.metadata).toEqual({ cart_id: 'cart_x', item_count: '2' });
    expect(p.client_reference_id).toBe('cart_x');
    expect(p.shipping_address_collection).toBeUndefined();
  });

  it('collects shipping once when any certificate is a print', () => {
    const p = checkoutParams([item(), item({ edition: 'print' })], { ...opts, shippingRateId: 'shr_123' });
    expect(p.line_items!.map((l) => l.price_data!.unit_amount)).toEqual([2900, 4900]);
    expect(p.shipping_options).toEqual([{ shipping_rate: 'shr_123' }]);
  });

  it('refuses print without a shipping rate, empty carts and carts over 10', () => {
    expect(() => checkoutParams([item({ edition: 'print' })], opts)).toThrow(/SHIPPING_RATE/);
    expect(() => checkoutParams([], opts)).toThrow(/empty/);
    expect(() => checkoutParams(Array.from({ length: 11 }, () => item()), opts)).toThrow(/more than 10/);
  });

  it('flags default to closed unless set to exactly "true"', () => {
    expect(readBuildFlags({})).toMatchObject({ SALES_OPEN: false, PAYDIRT_ENABLED: false, GA4_ID: '' });
    expect(readBuildFlags({ SALES_OPEN: 'yes', PAYDIRT_ENABLED: '1' })).toMatchObject({ SALES_OPEN: false, PAYDIRT_ENABLED: false });
    expect(readBuildFlags({ SALES_OPEN: 'TRUE ' }).SALES_OPEN).toBe(true);
    expect(readBuildFlags({ PUBLIC_GA4_ID: '<script>' }).GA4_ID).toBe('');
  });
});
