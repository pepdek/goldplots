// Client cart (localStorage). Each line is one personalized certificate.
// The server re-validates every line at checkout; nothing here is trusted.
import { track } from './analytics';
import { openDrawer } from './drawer';
import { formatLongDate } from '../lib/dates';

export interface CartItem {
  key: string;
  edition: 'digital' | 'print';
  recipient_name: string;
  message: string;
  occasion: string;
  dedication: string;
  commemorated_date: string;
  gift: boolean;
  recipient_email: string;
  delivery_date: string;
  paydirt: boolean;
  paydirt_waitlist: boolean;
}

interface Config {
  currency: string;
  prices: Record<'digital' | 'print', number>;
  names: Record<'digital' | 'print', string>;
  productName: string;
  thumb: string;
  labels: Record<string, string>;
  dedications: Record<string, string>;
}

const KEY = 'gp_cart_v1';
export const MAX_ITEMS = 10;
let memory: CartItem[] = [];
let dispatches = false;
const listeners = new Set<() => void>();

export function config(): Config | null {
  const raw = document.body.dataset.cartConfig;
  return raw ? (JSON.parse(raw) as Config) : null;
}

export function getItems(): CartItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.items)) {
        dispatches = parsed.dispatches === true;
        return parsed.items as CartItem[];
      }
    }
  } catch {
    /* storage unavailable: fall back to memory */
  }
  return memory;
}

function save(items: CartItem[]) {
  memory = items;
  try {
    localStorage.setItem(KEY, JSON.stringify({ items, dispatches }));
  } catch {
    /* ignore */
  }
  listeners.forEach((fn) => fn());
}

export const onChange = (fn: () => void) => listeners.add(fn);

export function addItem(item: Omit<CartItem, 'key'>): boolean {
  const items = getItems();
  if (items.length >= MAX_ITEMS) return false;
  save([...items, { ...item, key: crypto.randomUUID() }]);
  return true;
}

export function updateItem(key: string, item: Omit<CartItem, 'key'>) {
  save(getItems().map((i) => (i.key === key ? { ...item, key } : i)));
}

export function removeItem(key: string) {
  save(getItems().filter((i) => i.key !== key));
}

export function clearCart() {
  dispatches = false;
  save([]);
}

export function setDispatches(v: boolean) {
  dispatches = v;
  save(getItems());
}

export const getDispatches = () => (getItems(), dispatches);

export function money(cents: number, currency = 'USD') {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

/** Render cart lines into every [data-cart-lines] list (drawer and cart page). */
function render(errors: Record<number, string> = {}) {
  const cfg = config();
  if (!cfg) return;
  const items = getItems();
  const L = cfg.labels;
  document.querySelectorAll<HTMLElement>('[data-cart-count]').forEach((c) => {
    c.textContent = String(items.length);
    c.dataset.count = String(items.length);
  });
  const subtotal = items.reduce((s, i) => s + cfg.prices[i.edition], 0);
  document.querySelectorAll<HTMLElement>('[data-cart-subtotal]').forEach((s) => (s.textContent = money(subtotal, cfg.currency)));
  document.querySelectorAll<HTMLElement>('[data-cart-foot]').forEach((f) => (f.hidden = items.length === 0));

  document.querySelectorAll<HTMLElement>('[data-cart-lines]').forEach((list) => {
    list.replaceChildren();
    if (!items.length) {
      const li = el('li', 'cart-empty');
      li.appendChild(el('p', undefined, L.empty));
      const a = el('a', 'btn btn--outline', L.emptyCta);
      a.setAttribute('href', '/certificate');
      li.appendChild(a);
      list.appendChild(li);
      return;
    }
    items.forEach((item, i) => {
      const li = el('li', 'cart-line');
      const thumb = el('div', 'cart-line__thumb');
      const img = el('img');
      img.src = cfg.thumb;
      img.alt = '';
      img.width = 88;
      img.height = 88;
      thumb.appendChild(img);
      const info = el('div');
      info.appendChild(el('p', 'cart-line__title', `${cfg.productName}, ${cfg.names[item.edition]}`));
      info.appendChild(el('p', 'cart-line__meta', `${cfg.dedications[item.dedication] ?? ''} ${item.recipient_name}`.trim()));
      if (item.commemorated_date) info.appendChild(el('p', 'cart-line__meta', L.dateLine.replace('{date}', formatLongDate(item.commemorated_date))));
      if (item.gift && item.recipient_email) {
        info.appendChild(el('p', 'cart-line__meta', L.giftLine.replace('{email}', item.recipient_email).replace('{date}', formatLongDate(item.delivery_date))));
      }
      const actions = el('div', 'cart-line__actions');
      const edit = el('a', undefined, L.edit);
      edit.setAttribute('href', `/certificate?edit=${encodeURIComponent(item.key)}`);
      const rm = el('button', 'linklike', L.remove);
      rm.type = 'button';
      rm.setAttribute('aria-label', `${L.remove}: ${item.recipient_name}`);
      rm.addEventListener('click', () => removeItem(item.key));
      actions.appendChild(edit);
      actions.appendChild(rm);
      info.appendChild(actions);
      if (errors[i]) info.appendChild(el('p', 'cart-line__error', errors[i]));
      li.appendChild(thumb);
      li.appendChild(info);
      li.appendChild(el('span', 'cart-line__price', money(cfg.prices[item.edition], cfg.currency)));
      list.appendChild(li);
    });
  });
}

export function showCart() {
  openDrawer('cart-drawer');
}

export async function checkout(button: HTMLButtonElement, status: HTMLElement) {
  const cfg = config()!;
  const items = getItems();
  if (!items.length) return;
  const idle = button.textContent;
  button.disabled = true;
  button.textContent = cfg.labels.checkingOut;
  status.textContent = '';
  try {
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ items: items.map(({ key: _k, ...rest }) => rest), dispatches: getDispatches() }),
    });
    const data = (await res.json()) as { url?: string; error?: string; itemErrors?: Record<number, Record<string, string>> };
    if (res.ok && data.url) {
      track('begin_checkout', {
        currency: cfg.currency,
        value: items.reduce((s, i) => s + cfg.prices[i.edition], 0) / 100,
        items: items.map((i) => ({ item_id: `certificate-${i.edition}`, item_name: `${cfg.productName}, ${cfg.names[i.edition]}`, price: cfg.prices[i.edition] / 100, quantity: 1 })),
      });
      location.assign(data.url);
      return;
    }
    const lineErrors: Record<number, string> = {};
    for (const [i, errs] of Object.entries(data.itemErrors ?? {})) lineErrors[Number(i)] = Object.values(errs).join(' ');
    render(lineErrors);
    status.textContent = data.error ?? cfg.labels.generic;
  } catch {
    status.textContent = cfg.labels.generic;
  } finally {
    button.disabled = false;
    button.textContent = idle;
  }
}

export function initCart() {
  if (!config()) return;
  onChange(() => render());
  render();
  window.addEventListener('storage', (e) => e.key === KEY && render());
}
