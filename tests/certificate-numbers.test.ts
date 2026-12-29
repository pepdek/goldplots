import { describe, it, expect } from 'vitest';
import { claimCertificate, type NewOrder } from '../src/lib/db';
import { createTestDb } from './helpers/sqlite-d1';

const order = (i: number, sessionId = `cs_${i}`): NewOrder => ({
  id: `order-${i}-${Math.random()}`,
  sessionId,
  itemIndex: 0,
  paymentIntent: `pi_${i}`,
  edition: 'digital',
  buyerEmail: `b${i}@example.com`,
  recipientName: `R ${i}`,
  message: '',
  occasion: 'none',
  dedication: 'presented',
  commemoratedDate: null,
  recipientEmail: null,
  deliveryDate: null,
  dispatches: false,
  paydirt: false,
  paydirtWaitlist: false,
  amountTotal: 2900,
  currency: 'usd',
  shippingJson: null,
  createdAt: new Date().toISOString(),
});

describe('certificate numbers', () => {
  it('are unique, sequential and gap-free across many concurrent orders', async () => {
    const db = createTestDb();
    const results = await Promise.all(Array.from({ length: 40 }, (_, i) => claimCertificate(db, order(i))));
    const numbers = results.map((r) => r.order.certificate_number).sort((a, b) => a - b);
    expect(numbers).toEqual(Array.from({ length: 40 }, (_, i) => i + 1));
    expect(new Set(numbers).size).toBe(40);
  });

  it('replays do not consume a number', async () => {
    const db = createTestDb();
    const a = await claimCertificate(db, order(1, 'cs_same'));
    const b = await claimCertificate(db, order(2, 'cs_same'));
    const c = await claimCertificate(db, order(3));
    expect(a.created).toBe(true);
    expect(b.created).toBe(false);
    expect(b.order.certificate_number).toBe(1);
    expect(c.order.certificate_number).toBe(2);
  });

  it('the database itself rejects a duplicate certificate number', async () => {
    const db = createTestDb();
    await claimCertificate(db, order(1));
    expect(() =>
      db.raw
        .prepare(
          `INSERT INTO orders (id, stripe_session_id, certificate_number, edition, buyer_email, recipient_name, created_at)
           VALUES ('dup', 'cs_dup', 1, 'digital', 'x@example.com', 'X', '2026-01-01')`,
        )
        .run(),
    ).toThrow(/UNIQUE/);
  });

  it('a failed batch rolls back the counter', async () => {
    const db = createTestDb();
    await claimCertificate(db, order(1));
    const bad = { ...order(2), edition: 'hologram' as any }; // violates CHECK constraint
    await expect(claimCertificate(db, bad)).rejects.toThrow();
    const counter = await db.prepare('SELECT last_number FROM certificate_counter').first<{ last_number: number }>();
    expect(counter!.last_number).toBe(1);
    expect((await claimCertificate(db, order(3))).order.certificate_number).toBe(2);
  });
});
