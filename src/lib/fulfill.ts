// The order pipeline. Every step is idempotent and resumable: a replayed or retried
// webhook re-runs only the steps that have not completed yet.
import type { SqlDb, NewOrder, OrderRow } from './db';
import { claimCertificate, setPdfKey, markEmailSentForSession, markDeliverySent, setPrintStatus, dueGiftDeliveries, getOrderById, getOrdersBySession } from './db';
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

async function processCertificate(deps: Deps, input: NewOrder): Promise<{ order: OrderRow; created: boolean }> {
  const { order: claimed, created } = await claimCertificate(deps.db, input);
  let order = claimed;
  if (order.status === 'refunded') return { order, created };

  order = await ensurePdf(deps, order);

  if (order.edition === 'print' && !order.print_status) {
    const r = await deps.print.submit({ order, pdfKey: order.pdf_key!, shipping: order.shipping_json ? JSON.parse(order.shipping_json) : null });
    await setPrintStatus(deps.db, order.id, r.status, r.reference);
    order = { ...order, print_status: r.status, print_ref: r.reference };
  }

  // Gift due today: send to the recipient now, so the buyer's email can say "sent".
  const today = todayPacific(deps.now());
  if (order.recipient_email && order.delivery_date && order.delivery_date <= today && !order.delivery_sent_at) {
    await deps.email.send({ ...giftEmail(order, await linksFor(deps, order), deps.claimHolder), idempotencyKey: `gift-${order.stripe_session_id}-${order.item_index}` });
    const at = deps.now().toISOString();
    await markDeliverySent(deps.db, order.id, at);
    order = { ...order, delivery_sent_at: at };
  }
  return { order, created };
}

async function sendConfirmation(deps: Deps, orders: OrderRow[], idempotencyKey?: string) {
  const links = new Map<number, Awaited<ReturnType<typeof linksFor>>>();
  for (const o of orders) links.set(o.certificate_number, await linksFor(deps, o));
  await deps.email.send({ ...confirmationEmail(orders, links, deps.claimHolder), idempotencyKey });
}

/**
 * Fulfil every certificate in one checkout: number, PDF, print, same-day gifts,
 * then ONE confirmation email to the buyer listing them all.
 */
export async function fulfillSession(deps: Deps, inputs: NewOrder[]): Promise<{ orders: OrderRow[]; created: number }> {
  if (!inputs.length) throw new Error('Checkout has no certificates');
  const sessionId = inputs[0].sessionId;
  let created = 0;
  for (const input of [...inputs].sort((a, b) => a.itemIndex - b.itemIndex)) {
    const r = await processCertificate(deps, input);
    if (r.created) created++;
  }
  const orders = (await getOrdersBySession(deps.db, sessionId)).filter((o) => o.status === 'paid');
  if (orders.length && orders.some((o) => !o.email_sent_at)) {
    await sendConfirmation(deps, orders, `confirm-${sessionId}`);
    await markEmailSentForSession(deps.db, sessionId, deps.now().toISOString());
  }
  return { orders: await getOrdersBySession(deps.db, sessionId), created };
}

/** Admin "resend": a fresh confirmation (new download links) for the whole checkout. */
export async function resendConfirmation(deps: Deps, orderId: string): Promise<OrderRow[]> {
  const found = await getOrderById(deps.db, orderId);
  if (!found) throw new Error('Order not found');
  const orders = (await getOrdersBySession(deps.db, found.stripe_session_id)).filter((o) => o.status === 'paid');
  if (!orders.length) throw new Error('Order is refunded');
  const ready: OrderRow[] = [];
  for (const o of orders) ready.push(await ensurePdf(deps, o));
  await sendConfirmation(deps, ready);
  await markEmailSentForSession(deps.db, found.stripe_session_id, deps.now().toISOString());
  return ready;
}

/** Daily cron: send gifts whose delivery date has arrived. */
export async function deliverDueGifts(deps: Deps): Promise<{ sent: number; failed: number }> {
  const due = await dueGiftDeliveries(deps.db, todayPacific(deps.now()));
  let sent = 0;
  let failed = 0;
  for (const order of due) {
    try {
      await deps.email.send({ ...giftEmail(order, await linksFor(deps, order), deps.claimHolder), idempotencyKey: `gift-${order.stripe_session_id}-${order.item_index}` });
      await markDeliverySent(deps.db, order.id, deps.now().toISOString());
      sent++;
    } catch (e) {
      failed++;
      console.error(`[gift] certificate ${order.certificate_number} failed`, e);
    }
  }
  return { sent, failed };
}
