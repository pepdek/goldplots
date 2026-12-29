import { readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { DISCLAIMER_TEXT_START } from '../../src/lib/email';
import type { OrderRow } from '../../src/lib/db';

export function walkStrings(v: unknown, path: string, out: { path: string; text: string }[] = []) {
  if (typeof v === 'string') out.push({ path, text: v });
  else if (Array.isArray(v)) v.forEach((x, i) => walkStrings(x, `${path}[${i}]`, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walkStrings(x, `${path}.${k}`, out);
  return out;
}

export function files(dir: string, exts: string[]): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p, exts) : exts.some((e) => p.endsWith(e)) ? [p] : [];
  });
}

export const sampleOrder: OrderRow = {
  id: 'o1', stripe_session_id: 'cs_1', item_index: 0, stripe_payment_intent: 'pi_1', certificate_number: 42, edition: 'print',
  buyer_email: 'buyer@example.com', recipient_name: 'Sam Rivera', message: 'Happy Father’s Day.', occasion: 'fathers_day', dedication: 'presented', commemorated_date: '1958-03-02',
  recipient_email: 'dad@example.com', delivery_date: '2027-06-20', dispatches_opt_in: 1, paydirt: 0, paydirt_waitlist: 0,
  amount_total: 4900, currency: 'usd', shipping_json: null, status: 'paid', pdf_key: 'certificates/000042.pdf',
  email_sent_at: null, delivery_sent_at: null, print_status: null, print_ref: null, created_at: '2026-12-16T20:00:00.000Z', refunded_at: null,
};
export const links = { download: 'https://goldplots.test/api/certificate/42?exp=1&sig=x', share: 'https://goldplots.test/c/42?k=y' };

/** Strip the disclaimer block (and only that) from an email. */
export function emailWithoutDisclaimer(m: { html: string; text: string; subject: string }) {
  const html = m.html.replace(/<div data-disclaimer[^>]*>[\s\S]*?<\/div>/, '');
  const text = m.text.split(DISCLAIMER_TEXT_START)[0];
  return { html: html.replace(/<[^>]+>/g, ' '), text, subject: m.subject };
}

