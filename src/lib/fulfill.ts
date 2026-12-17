// The order pipeline. Every step is idempotent and resumable: a replayed or retried
// webhook re-runs only the steps that have not completed yet.
import type { SqlDb, NewOrder, OrderRow } from './db';
import { claimCertificate, setPdfKey, markEmailSent, markDeliverySent, setPrintStatus, dueGiftDeliveries, getOrderById } from './db';
import { renderCertificatePdf } from './pdf';
import { confirmationEmail, giftEmail, type EmailSender } from './email';
import type { PrintProvider } from './fulfillment';
import { downloadUrl, shareUrl } from './signing';
import { DOWNLOAD_LINK_DAYS, formatCertNumber } from '../config/site';
import { todayPacific, issuedDate } from './dates';

export interface BlobStore {
  put(key: string, value: Uint8Array, opts?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
  get(key: string): Promise<{ body: ReadableStream; size?: number } | null>;
}

export interface Deps {
  db: SqlDb;
  blobs: BlobStore;
  email: EmailSender;
  print: PrintProvider;
  siteUrl: string;
  signingSecret: string;
  claimHolder?: string;
  now: () => Date;
}

export function pdfKeyFor(n: number) {
  return `certificates/${formatCertNumber(n)}.pdf`;
}

export async function linksFor(deps: Deps, order: OrderRow) {
  return {
    download: await downloadUrl(deps.siteUrl, deps.signingSecret, order.certificate_number, DOWNLOAD_LINK_DAYS, deps.now().getTime()),
    share: await shareUrl(deps.siteUrl, deps.signingSecret, order.certificate_number),
  };
}

export async function ensurePdf(deps: Deps, order: OrderRow): Promise<OrderRow> {
  if (order.pdf_key) return order;
  const bytes = await renderCertificatePdf({
    number: order.certificate_number,
    recipientName: order.recipient_name,
    message: order.message,
    issuedDate: issuedDate(order.created_at),
    dedication: order.dedication,
    commemoratedDate: order.commemorated_date,
    publicUrl: `${deps.siteUrl}/c/${order.certificate_number}`,
    claimHolder: deps.claimHolder,
  });
  const key = pdfKeyFor(order.certificate_number);
  await deps.blobs.put(key, bytes, { httpMetadata: { contentType: 'application/pdf' } });
  await setPdfKey(deps.db, order.id, key);
  return { ...order, pdf_key: key };
}

export async function fulfillOrder(deps: Deps, input: NewOrder): Promise<{ order: OrderRow; created: boolean }> {
  const { order: claimed, created } = await claimCertificate(deps.db, input);
  let order = claimed;
  if (order.status === 'refunded') return { order, created };

  order = await ensurePdf(deps, order);

  if (order.edition === 'print' && !order.print_status) {
    const r = await deps.print.submit({ order, pdfKey: order.pdf_key!, shipping: order.shipping_json ? JSON.parse(order.shipping_json) : null });
    await setPrintStatus(deps.db, order.id, r.status, r.reference);
    order = { ...order, print_status: r.status, print_ref: r.reference };
  }

  const links = await linksFor(deps, order);
  const today = todayPacific(deps.now());

  // Gift due today: send to the recipient first so the buyer's email can say "sent".
  if (order.recipient_email && order.delivery_date && order.delivery_date <= today && !order.delivery_sent_at) {
    await deps.email.send({ ...giftEmail(order, links, deps.claimHolder), idempotencyKey: `gift-${order.stripe_session_id}` });
    const at = deps.now().toISOString();
    await markDeliverySent(deps.db, order.id, at);
    order = { ...order, delivery_sent_at: at };
  }

  if (!order.email_sent_at) {
    await deps.email.send({ ...confirmationEmail(order, links, deps.claimHolder), idempotencyKey: `confirm-${order.stripe_session_id}` });
    const at = deps.now().toISOString();
    await markEmailSent(deps.db, order.id, at);
    order = { ...order, email_sent_at: at };
  }

  return { order, created };
}

/** Admin "resend": always sends a fresh confirmation (new download link). */
export async function resendConfirmation(deps: Deps, orderId: string): Promise<OrderRow> {
  const found = await getOrderById(deps.db, orderId);
  if (!found) throw new Error('Order not found');
  if (found.status === 'refunded') throw new Error('Order is refunded');
  const order = await ensurePdf(deps, found);
  await deps.email.send(confirmationEmail(order, await linksFor(deps, order), deps.claimHolder));
  await markEmailSent(deps.db, order.id, deps.now().toISOString());
  return order;
}

/** Daily cron: send gifts whose delivery date has arrived. */
export async function deliverDueGifts(deps: Deps): Promise<{ sent: number; failed: number }> {
  const due = await dueGiftDeliveries(deps.db, todayPacific(deps.now()));
  let sent = 0;
  let failed = 0;
  for (const order of due) {
    try {
      await deps.email.send({ ...giftEmail(order, await linksFor(deps, order), deps.claimHolder), idempotencyKey: `gift-${order.stripe_session_id}` });
      await markDeliverySent(deps.db, order.id, deps.now().toISOString());
      sent++;
    } catch (e) {
      failed++;
      console.error(`[gift] certificate ${order.certificate_number} failed`, e);
    }
  }
  return { sent, failed };
}
