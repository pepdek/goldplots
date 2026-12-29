// Server-side cart validation, shared by /api/validate-item and /api/checkout.
import { COPY } from '../content/copy';
import { FLAGS, PAYDIRT } from '../config/site';
import { validateOrderInput, type OrderInput, type Field } from './validation';
import { MAX_CART_ITEMS } from './stripe';

export interface CartOpts {
  today: string;
  shippingRateId?: string;
}

function itemOpts(o: CartOpts) {
  return {
    today: o.today,
    printAvailable: !!o.shippingRateId,
    paydirtAvailable: FLAGS.PAYDIRT_ENABLED && PAYDIRT.priceCents != null && !!o.shippingRateId,
  };
}

export function validateItem(raw: Record<string, unknown>, o: CartOpts) {
  return validateOrderInput(raw, itemOpts(o));
}

export type CartResult =
  | { ok: true; items: OrderInput[]; dispatches: boolean }
  | { ok: false; error?: string; itemErrors?: Record<number, Partial<Record<Field, string>>> };

export function validateCart(body: unknown, o: CartOpts): CartResult {
  const b = (body ?? {}) as { items?: unknown; dispatches?: unknown };
  if (!Array.isArray(b.items) || b.items.length === 0) return { ok: false, error: COPY.errors.cartEmpty };
  if (b.items.length > MAX_CART_ITEMS) return { ok: false, error: COPY.errors.cartTooLarge };
  const items: OrderInput[] = [];
  const itemErrors: Record<number, Partial<Record<Field, string>>> = {};
  b.items.forEach((raw, i) => {
    const r = validateItem((raw ?? {}) as Record<string, unknown>, o);
    if (r.ok) items.push(r.data);
    else itemErrors[i] = r.errors;
  });
  if (Object.keys(itemErrors).length) return { ok: false, itemErrors };
  return { ok: true, items, dispatches: b.dispatches === true || b.dispatches === 'on' };
}
