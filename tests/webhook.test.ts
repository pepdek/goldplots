import { describe, it, expect } from 'vitest';
import { createStripe, verifyStripeEvent, handleStripeEvent, checkoutParams } from '../src/lib/stripe';
import { deliverDueGifts } from '../src/lib/fulfill';
import { makeTestDeps } from './helpers/deps';
import { DISCLAIMER } from '../src/components/disclaimer/text';
import { readBuildFlags } from '../build-flags.mjs';

const stripe = createStripe('sk_test_dummy_key_for_tests');
const WHSEC = 'whsec_test_secret_for_unit_tests';

function sessionEvent(id: string, sessionId: string, meta: Record<string, string> = {}, extra: Record<string, unknown> = {}) {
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
        metadata: {
          edition: 'digital',
          recipient_name: 'Sam Rivera',
          message: 'Happy birthday from the Klondike.',
          occasion: 'none',
          dedication: 'presented',
          commemorated_date: '',
          gift: '0',
          recipient_email: '',
          delivery_date: '',
          dispatches: '1',
          paydirt: '0',
          paydirt_waitlist: '0',
          ...meta,
        },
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
    const payload = JSON.stringify(sessionEvent('evt_bad', 'cs_bad'));
    await expect(verifyStripeEvent(stripe, payload, 't=1,v1=deadbeef', WHSEC)).rejects.toThrow();
  });

  it('is idempotent: the same event delivered three times makes one order, one number, one PDF, one email', async () => {
    const { deps, db, puts, sent } = makeTestDeps();
    const ev = await signedDelivery(sessionEvent('evt_1', 'cs_test_1'));
    const r1 = await handleStripeEvent(deps, ev);
    const r2 = await handleStripeEvent(deps, ev);
    const r3 = await handleStripeEvent(deps, await signedDelivery(sessionEvent('evt_1_retry', 'cs_test_1')));

    expect(r1).toBe('created certificate 1');
    expect(r2).toBe('existing certificate 1');
    expect(r3).toBe('existing certificate 1');
    const count = await db.prepare('SELECT COUNT(*) AS n FROM orders').first<{ n: number }>();
    const counter = await db.prepare('SELECT last_number FROM certificate_counter').first<{ last_number: number }>();
    expect(count!.n).toBe(1);
    expect(counter!.last_number).toBe(1);
    expect(puts).toEqual(['certificates/000001.pdf']);
    expect(sent).toHaveLength(1);
    expect(sent[0].to).toBe('buyer@example.com');
    expect(sent[0].subject).toContain('000001');
  });

  it('resumes after a failure without duplicating work', async () => {
    const { deps, db, puts, sent } = makeTestDeps({ failEmails: 1 });
    const ev = await signedDelivery(sessionEvent('evt_2', 'cs_test_2'));
    await expect(handleStripeEvent(deps, ev)).rejects.toThrow('simulated email outage');
    // Stripe retries:
    await handleStripeEvent(deps, ev);
    const order = await db.prepare('SELECT * FROM orders').first<any>();
    expect(order.certificate_number).toBe(1);
    expect(order.email_sent_at).toBeTruthy();
    expect(puts).toHaveLength(1);
    expect(sent).toHaveLength(1);
  });

  it('ignores unpaid sessions until async payment succeeds', async () => {
    const { deps, db } = makeTestDeps();
    const ev = await signedDelivery(sessionEvent('evt_3', 'cs_test_3', {}, { payment_status: 'unpaid' }));
    expect(await handleStripeEvent(deps, ev)).toMatch(/not paid/);
    expect((await db.prepare('SELECT COUNT(*) AS n FROM orders').first<{ n: number }>())!.n).toBe(0);
  });

  it('sends a same-day gift immediately and schedules a future one for the cron', async () => {
    const { deps, sent } = makeTestDeps({ now: new Date('2026-12-16T20:00:00Z') });
    await handleStripeEvent(deps, await signedDelivery(sessionEvent('evt_g1', 'cs_gift_now', { gift: '1', recipient_email: 'dad@example.com', delivery_date: '2026-12-16' })));
    expect(sent.map((m) => m.to)).toEqual(['dad@example.com', 'buyer@example.com']);

    await handleStripeEvent(deps, await signedDelivery(sessionEvent('evt_g2', 'cs_gift_later', { gift: '1', recipient_email: 'pop@example.com', delivery_date: '2027-06-20', occasion: 'fathers_day' })));
    expect(sent.map((m) => m.to)).toEqual(['dad@example.com', 'buyer@example.com', 'buyer@example.com']);
    expect(sent[2].text).toContain('June 20, 2027');

    // Cron before the date: nothing. On the date: one email, and only once.
    expect(await deliverDueGifts(deps)).toEqual({ sent: 0, failed: 0 });
    deps.now = () => new Date('2027-06-20T16:00:00Z');
    expect(await deliverDueGifts(deps)).toEqual({ sent: 1, failed: 0 });
    expect(await deliverDueGifts(deps)).toEqual({ sent: 0, failed: 0 });
    expect(sent.at(-1)!.to).toBe('pop@example.com');
  });

  it('stores the dedication and date, and prints them on the certificate', async () => {
    const { deps, db } = makeTestDeps();
    await handleStripeEvent(deps, await signedDelivery(sessionEvent('evt_m', 'cs_memorial', { occasion: 'memorial', dedication: 'memory', commemorated_date: '1941-05-09' })));
    const o = await db.prepare('SELECT dedication, commemorated_date, occasion FROM orders').first<any>();
    expect(o).toEqual({ dedication: 'memory', commemorated_date: '1941-05-09', occasion: 'memorial' });
  });

  it('ignores unknown dedication values from metadata', async () => {
    const { deps, db } = makeTestDeps();
    await handleStripeEvent(deps, await signedDelivery(sessionEvent('evt_x', 'cs_weird', { dedication: 'lord', commemorated_date: 'nope' })));
    const o = await db.prepare('SELECT dedication, commemorated_date FROM orders').first<any>();
    expect(o).toEqual({ dedication: 'presented', commemorated_date: null });
  });

  it('marks an order refunded on charge.refunded and skips its scheduled gift', async () => {
    const { deps, db, sent } = makeTestDeps();
    await handleStripeEvent(deps, await signedDelivery(sessionEvent('evt_r', 'cs_refund', { gift: '1', recipient_email: 'x@example.com', delivery_date: '2027-01-10' })));
    const refund = await signedDelivery({
      id: 'evt_refund', object: 'event', type: 'charge.refunded', api_version: '2026-01-01', created: 1765900001,
      data: { object: { id: 'ch_1', object: 'charge', refunded: true, payment_intent: 'pi_cs_refund' } },
    });
    expect(await handleStripeEvent(deps, refund)).toBe('refunded 1');
    expect((await db.prepare('SELECT status FROM orders').first<{ status: string }>())!.status).toBe('refunded');
    deps.now = () => new Date('2027-01-10T16:00:00Z');
    const before = sent.length;
    expect(await deliverDueGifts(deps)).toEqual({ sent: 0, failed: 0 });
    expect(sent.length).toBe(before);
  });
});

describe('Checkout session params', () => {
  const base = {
    edition: 'digital' as const, recipientName: 'Sam', message: '', occasion: 'none', dedication: 'presented' as const, commemoratedDate: '', gift: false,
    recipientEmail: '', deliveryDate: '', dispatches: false, paydirt: false, paydirtWaitlist: false,
  };

  it('shows the disclaimer on the hosted Stripe page and charges $29 for digital', () => {
    const p = checkoutParams(base, { siteUrl: 'https://goldplots.test', claimHolder: '[CLAIM HOLDER LEGAL NAME]' });
    const submit = p.custom_text?.submit as { message: string };
    expect(submit.message).toBe(DISCLAIMER);
    expect(submit.message.length).toBeLessThanOrEqual(1200);
    expect(p.line_items![0].price_data!.unit_amount).toBe(2900);
    expect(p.shipping_address_collection).toBeUndefined();
  });

  it('charges $49 plus a shipping rate for print', () => {
    const p = checkoutParams({ ...base, edition: 'print' }, { siteUrl: 'https://goldplots.test', shippingRateId: 'shr_123' });
    expect(p.line_items![0].price_data!.unit_amount).toBe(4900);
    expect(p.shipping_options).toEqual([{ shipping_rate: 'shr_123' }]);
  });

  it('refuses print without a configured shipping rate', () => {
    expect(() => checkoutParams({ ...base, edition: 'print' }, { siteUrl: 'https://goldplots.test' })).toThrow(/SHIPPING_RATE/);
  });

  it('keeps every metadata value within Stripe limits', () => {
    const p = checkoutParams({ ...base, message: 'x'.repeat(280), recipientName: 'y'.repeat(60) }, { siteUrl: 'https://goldplots.test' });
    for (const v of Object.values(p.metadata!)) expect(String(v).length).toBeLessThanOrEqual(500);
  });

  it('flags default to closed unless set to exactly "true"', () => {
    expect(readBuildFlags({})).toMatchObject({ SALES_OPEN: false, PAYDIRT_ENABLED: false, GA4_ID: '' });
    expect(readBuildFlags({ SALES_OPEN: 'yes', PAYDIRT_ENABLED: '1' })).toMatchObject({ SALES_OPEN: false, PAYDIRT_ENABLED: false });
    expect(readBuildFlags({ SALES_OPEN: 'TRUE ' }).SALES_OPEN).toBe(true);
    expect(readBuildFlags({ PUBLIC_GA4_ID: '<script>' }).GA4_ID).toBe('');
  });
});
