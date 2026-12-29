// Product page buy box: edition price, occasion presets, live preview,
// server-validated "Add to cart", edit mode (?edit=key), sticky mobile bar.
import { deliveryDateFor, todayPacific, formatLongDate, addDays, type DateRule } from '../lib/dates';
import { addItem, updateItem, getItems, showCart, MAX_ITEMS, type CartItem } from './cart';

interface Preset { id: string; message: string; dedication: string; date: DateRule; gift: boolean }
interface PdpConfig {
  prices: Record<string, number>;
  currency: string;
  presets: Preset[];
  labels: Record<string, string>;
}

export function initPdp() {
  const form = document.querySelector<HTMLFormElement>('.buybox form');
  if (!form) return;
  const q = <T = HTMLElement,>(s: string) => form.querySelector(s) as T | null;
  const priceEl = document.querySelector<HTMLElement>('[data-price]');
  const noteEl = document.querySelector<HTMLElement>('[data-price-note]');
  const stickyPrice = document.querySelector<HTMLElement>('[data-sticky-price]');

  // Edition pills update price + note (works with sales open or closed).
  const syncEdition = () => {
    const e = q<HTMLInputElement>('input[name="edition"]:checked');
    if (!e) return;
    if (priceEl) priceEl.textContent = e.dataset.price ?? '';
    if (stickyPrice) stickyPrice.textContent = e.dataset.price ?? '';
    if (noteEl) noteEl.textContent = e.dataset.note ?? '';
  };
  form.querySelectorAll('input[name="edition"]').forEach((r) => r.addEventListener('change', syncEdition));

  // Sticky bar appears once the main buy button scrolls out of view.
  const sticky = document.querySelector<HTMLElement>('[data-sticky-buy]');
  const anchor = q('[data-add]') ?? document.querySelector('.buybox .btn');
  if (sticky && anchor && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => sticky.classList.toggle('is-visible', !e.isIntersecting && e.boundingClientRect.top < 0)).observe(anchor);
  }

  const params = new URLSearchParams(location.search);
  const ed = params.get('edition');
  const edInput = ed ? q<HTMLInputElement>(`input[name="edition"][value="${ed}"]`) : null;
  if (edInput) edInput.checked = true;
  syncEdition();

  if (!form.dataset.pdp) return; // sales closed: no personalization
  const cfg = JSON.parse(form.dataset.pdp) as PdpConfig;
  const L = cfg.labels;
  const today = todayPacific();

  const name = q<HTMLInputElement>('#recipient_name')!;
  const message = q<HTMLTextAreaElement>('#message')!;
  const occasion = q<HTMLSelectElement>('#occasion')!;
  const cdate = q<HTMLInputElement>('#commemorated_date')!;
  const gift = q<HTMLInputElement>('#gift')!;
  const giftFields = document.getElementById('gift-fields')!;
  const remail = q<HTMLInputElement>('#recipient_email')!;
  const ddate = q<HTMLInputElement>('#delivery_date')!;
  const count = q<HTMLElement>('[data-count]')!;
  const addBtn = q<HTMLButtonElement>('[data-add]')!;
  const toast = q<HTMLElement>('[data-toast]')!;
  const formError = q<HTMLElement>('[data-form-error]')!;
  const presetMessages = new Set(cfg.presets.map((p) => p.message).filter(Boolean));

  ddate.min = today;
  ddate.max = addDays(today, 365);
  cdate.max = addDays(today, 3 * 366);
  if (!ddate.value) ddate.value = today;

  // Live preview.
  const preview = document.querySelector<HTMLElement>('[data-cert-preview]');
  const sampleName = preview?.querySelector('[data-p="name"]')?.textContent ?? '';
  const labelFor = (d: string) => form.querySelector(`input[name="dedication"][value="${d}"] + span`)?.textContent ?? '';
  const updatePreview = () => {
    if (!preview) return;
    const set = (k: string, v: string) => {
      const el = preview.querySelector<HTMLElement>(`[data-p="${k}"]`)!;
      el.textContent = v;
      el.hidden = !v;
    };
    const ded = q<HTMLInputElement>('input[name="dedication"]:checked')?.value ?? 'presented';
    set('label', labelFor(ded));
    set('name', name.value.trim() || sampleName);
    set('message', message.value.trim() ? `“${message.value.trim()}”` : '');
    set('date', cdate.value ? formatLongDate(cdate.value) : '');
  };
  const updateCount = () => (count.textContent = `${message.value.length}/${message.maxLength}`);
  const syncGift = () => (giftFields.hidden = !gift.checked);
  form.addEventListener('input', () => {
    updatePreview();
    updateCount();
  });
  form.addEventListener('change', updatePreview);
  gift.addEventListener('change', syncGift);
  // Typing in a field brings the live preview back into view.
  [name, message, cdate].forEach((f) => f.addEventListener('focus', () => document.querySelector('[data-media]')?.dispatchEvent(new Event('gp:show-preview'))));

  const applyOccasion = () => {
    const p = cfg.presets.find((x) => x.id === occasion.value);
    if (!message.value.trim() || presetMessages.has(message.value)) message.value = p?.message ?? '';
    ddate.value = p ? deliveryDateFor(p.date, today) : today;
    const r = q<HTMLInputElement>(`input[name="dedication"][value="${p?.dedication ?? 'presented'}"]`);
    if (r) r.checked = true;
    updateCount();
    updatePreview();
  };
  occasion.addEventListener('change', applyOccasion);

  // Prefill: occasion from collection pages, or an existing cart line to edit.
  const editKey = params.get('edit');
  const editing = editKey ? getItems().find((i) => i.key === editKey) : undefined;
  if (editing) {
    q<HTMLInputElement>(`input[name="edition"][value="${editing.edition}"]`)!.checked = true;
    occasion.value = editing.occasion;
    q<HTMLInputElement>(`input[name="dedication"][value="${editing.dedication}"]`)!.checked = true;
    name.value = editing.recipient_name;
    message.value = editing.message;
    cdate.value = editing.commemorated_date;
    gift.checked = editing.gift;
    remail.value = editing.recipient_email;
    ddate.value = editing.delivery_date || today;
    const pw = q<HTMLInputElement>('#paydirt_waitlist');
    if (pw) pw.checked = editing.paydirt_waitlist;
    addBtn.textContent = L.update;
    syncEdition();
  } else {
    const occ = params.get('occasion');
    if (occ && cfg.presets.some((p) => p.id === occ)) {
      occasion.value = occ;
      applyOccasion();
      if (params.get('gift') === '1') gift.checked = true;
    }
  }
  syncGift();
  updateCount();
  updatePreview();

  const clearErrors = () => {
    formError.hidden = true;
    form.querySelectorAll<HTMLElement>('[data-error-for]').forEach((e) => (e.hidden = true));
    form.querySelectorAll('[aria-invalid]').forEach((e) => e.removeAttribute('aria-invalid'));
  };

  const collect = (): Omit<CartItem, 'key'> => ({
    edition: (q<HTMLInputElement>('input[name="edition"]:checked')?.value as 'digital' | 'print') ?? 'digital',
    recipient_name: name.value,
    message: message.value,
    occasion: occasion.value,
    dedication: q<HTMLInputElement>('input[name="dedication"]:checked')?.value ?? 'presented',
    commemorated_date: cdate.value,
    gift: gift.checked,
    recipient_email: gift.checked ? remail.value : '',
    delivery_date: gift.checked ? ddate.value : '',
    paydirt: !!q<HTMLInputElement>('#paydirt')?.checked,
    paydirt_waitlist: !!q<HTMLInputElement>('#paydirt_waitlist')?.checked,
  });

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    clearErrors();
    toast.textContent = '';
    if (!editing && getItems().length >= MAX_ITEMS) {
      formError.textContent = L.full;
      formError.hidden = false;
      formError.focus();
      return;
    }
    const item = collect();
    const idle = addBtn.textContent;
    addBtn.disabled = true;
    addBtn.textContent = L.adding;
    try {
      const res = await fetch('/api/validate-item', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(item) });
      const data = (await res.json()) as { ok?: boolean; item?: Record<string, unknown>; errors?: Record<string, string>; error?: string };
      if (res.ok && data.ok && data.item) {
        // Store the server-cleaned values (trimmed, normalized) in the cart.
        const v = data.item as Record<string, any>;
        const clean: Omit<CartItem, 'key'> = {
          ...item,
          recipient_name: v.recipientName,
          message: v.message,
          occasion: v.occasion,
          dedication: v.dedication,
          commemorated_date: v.commemoratedDate,
          recipient_email: v.recipientEmail,
          delivery_date: v.deliveryDate,
        };
        if (editing) {
          updateItem(editing.key, clean);
          toast.textContent = L.updated;
        } else {
          addItem(clean);
          toast.textContent = L.added;
        }
        showCart();
        return;
      }
      let first: HTMLElement | null = null;
      for (const [field, msg] of Object.entries(data.errors ?? {})) {
        const slot = form.querySelector<HTMLElement>(`[data-error-for="${field}"]`);
        const input = form.querySelector<HTMLElement>(`[name="${field}"]`);
        if (slot) {
          slot.textContent = msg;
          slot.hidden = false;
        }
        if (input) {
          input.setAttribute('aria-invalid', 'true');
          first ??= input;
        }
        if (field === 'recipient_email' || field === 'delivery_date') {
          gift.checked = true;
          syncGift();
        }
      }
      if (!first) {
        formError.textContent = data.error ?? L.generic;
        formError.hidden = false;
        first = formError;
      }
      first.focus();
    } catch {
      formError.textContent = L.generic;
      formError.hidden = false;
    } finally {
      addBtn.disabled = false;
      addBtn.textContent = idle;
    }
  });
}
