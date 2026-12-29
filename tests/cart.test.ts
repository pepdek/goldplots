import { describe, it, expect } from 'vitest';
import { validateCart } from '../src/lib/cart';
import { COPY } from '../src/content/copy';

const opts = { today: '2026-12-16', shippingRateId: 'shr_1' };
const ok = { edition: 'digital', recipient_name: 'Sam', message: 'Hi' };

describe('server-side cart validation', () => {
  it('accepts a valid cart and normalizes items', () => {
    const r = validateCart({ items: [ok, { ...ok, recipient_name: '  Ben  ', edition: 'print' }], dispatches: true }, opts);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.items.map((i) => i.recipientName)).toEqual(['Sam', 'Ben']);
      expect(r.dispatches).toBe(true);
    }
  });
  it('reports errors per line', () => {
    const r = validateCart({ items: [ok, { ...ok, message: 'A great investment' }, { ...ok, recipient_name: '' }] }, opts);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(Object.keys(r.itemErrors!)).toEqual(['1', '2']);
      expect(r.itemErrors![1].message).toBe(COPY.errors.rephrase);
    }
  });
  it('rejects empty, malformed and oversized carts', () => {
    expect(validateCart({}, opts)).toEqual({ ok: false, error: COPY.errors.cartEmpty });
    expect(validateCart({ items: 'nope' }, opts)).toEqual({ ok: false, error: COPY.errors.cartEmpty });
    expect(validateCart({ items: Array.from({ length: 11 }, () => ok) }, opts)).toEqual({ ok: false, error: COPY.errors.cartTooLarge });
  });
  it('refuses print when no shipping rate is configured', () => {
    const r = validateCart({ items: [{ ...ok, edition: 'print' }] }, { today: '2026-12-16' });
    expect(r.ok).toBe(false);
  });
});
