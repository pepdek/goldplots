// Data access. Written against the subset of the D1 API we use, so tests can run
// the same SQL on SQLite (see tests/helpers/sqlite-d1.ts).

export interface Stmt {
  bind(...values: unknown[]): Stmt;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  run(): Promise<{ meta: { changes: number } }>;
}
export interface SqlDb {
  prepare(query: string): Stmt;
  batch(statements: Stmt[]): Promise<{ meta: { changes: number } }[]>;
}

export interface OrderRow {
  id: string;
  stripe_session_id: string;
  item_index: number;
  stripe_payment_intent: string | null;
  certificate_number: number;
  edition: 'digital' | 'print';
  buyer_email: string;
  recipient_name: string;
  message: string;
  occasion: string;
  dedication: 'presented' | 'honor' | 'memory';
  commemorated_date: string | null;
  recipient_email: string | null;
  delivery_date: string | null;
  dispatches_opt_in: number;
  paydirt: number;
  paydirt_waitlist: number;
  amount_total: number | null;
  currency: string | null;
  shipping_json: string | null;
  status: 'paid' | 'refunded';
  pdf_key: string | null;
  email_sent_at: string | null;
  delivery_sent_at: string | null;
  print_status: string | null;
  print_ref: string | null;
  created_at: string;
  refunded_at: string | null;
}

export interface NewOrder {
  id: string;
  sessionId: string;
  itemIndex: number;
  paymentIntent: string | null;
  edition: 'digital' | 'print';
  buyerEmail: string;
  recipientName: string;
  message: string;
  occasion: string;
  dedication: 'presented' | 'honor' | 'memory';
  commemoratedDate: string | null;
  recipientEmail: string | null;
  deliveryDate: string | null;
  dispatches: boolean;
  paydirt: boolean;
  paydirtWaitlist: boolean;
  amountTotal: number | null;
  currency: string | null;
  shippingJson: string | null;
  createdAt: string;
}

/**
 * Idempotently create one certificate (one cart item of a Stripe Checkout Session)
 * and assign the next certificate number. Both statements run in one D1 batch
 * (a single transaction): the counter only advances when the row is inserted, so
 * numbers are sequential with no gaps, and a replayed webhook changes nothing.
 */
export async function claimCertificate(db: SqlDb, o: NewOrder): Promise<{ order: OrderRow; created: boolean }> {
  const notExists = 'NOT EXISTS (SELECT 1 FROM orders WHERE stripe_session_id = ? AND item_index = ?)';
  const [bump, insert] = await db.batch([
    db.prepare(`UPDATE certificate_counter SET last_number = last_number + 1 WHERE id = 1 AND ${notExists}`).bind(o.sessionId, o.itemIndex),
    db
      .prepare(
        `INSERT INTO orders (id, stripe_session_id, item_index, stripe_payment_intent, certificate_number, edition, buyer_email,
          recipient_name, message, occasion, dedication, commemorated_date, recipient_email, delivery_date, dispatches_opt_in,
          paydirt, paydirt_waitlist, amount_total, currency, shipping_json, status, created_at)
         SELECT ?, ?, ?, ?, last_number, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'paid', ?
         FROM certificate_counter WHERE id = 1 AND ${notExists}`,
      )
      .bind(
        o.id, o.sessionId, o.itemIndex, o.paymentIntent, o.edition, o.buyerEmail, o.recipientName, o.message, o.occasion,
        o.dedication, o.commemoratedDate, o.recipientEmail, o.deliveryDate, o.dispatches ? 1 : 0, o.paydirt ? 1 : 0, o.paydirtWaitlist ? 1 : 0,
        o.amountTotal, o.currency, o.shippingJson, o.createdAt, o.sessionId, o.itemIndex,
      ),
  ]);
  if (bump.meta.changes !== insert.meta.changes) {
    // Cannot happen inside one transaction; fail loudly if it ever does.
    throw new Error('Certificate counter and order insert diverged');
  }
  const order = await db
    .prepare('SELECT * FROM orders WHERE stripe_session_id = ? AND item_index = ?')
    .bind(o.sessionId, o.itemIndex)
    .first<OrderRow>();
  if (!order) throw new Error('Order missing after claim');
  return { order, created: insert.meta.changes === 1 };
}

/** All certificates bought in one checkout, in cart order. */
export async function getOrdersBySession(db: SqlDb, sessionId: string): Promise<OrderRow[]> {
  const { results } = await db.prepare('SELECT * FROM orders WHERE stripe_session_id = ? ORDER BY item_index').bind(sessionId).all<OrderRow>();
  return results;
}

export async function markEmailSentForSession(db: SqlDb, sessionId: string, at: string) {
  await db.prepare('UPDATE orders SET email_sent_at = ? WHERE stripe_session_id = ?').bind(at, sessionId).run();
}

// ---------- Carts (frozen at checkout, read by the webhook) ----------

export async function createCart(db: SqlDb, id: string, itemsJson: string, dispatches: boolean, at: string) {
  await db.prepare('INSERT INTO carts (id, items_json, dispatches_opt_in, created_at) VALUES (?, ?, ?, ?)').bind(id, itemsJson, dispatches ? 1 : 0, at).run();
}

export function getCart(db: SqlDb, id: string) {
  return db.prepare('SELECT * FROM carts WHERE id = ?').bind(id).first<{ id: string; items_json: string; dispatches_opt_in: number; created_at: string }>();
}

export function getOrderByNumber(db: SqlDb, n: number) {
  return db.prepare('SELECT * FROM orders WHERE certificate_number = ?').bind(n).first<OrderRow>();
}

export function getOrderById(db: SqlDb, id: string) {
  return db.prepare('SELECT * FROM orders WHERE id = ?').bind(id).first<OrderRow>();
}

export async function listOrders(db: SqlDb, opts: { q?: string; limit?: number; offset?: number } = {}): Promise<OrderRow[]> {
  const limit = Math.min(Math.max(opts.limit ?? 50, 1), 200);
  const offset = Math.max(opts.offset ?? 0, 0);
  const q = (opts.q ?? '').trim();
  if (q) {
    const n = Number(q.replace(/^0+/, ''));
    const like = `%${q.toLowerCase()}%`;
    const { results } = await db
      .prepare(
        `SELECT * FROM orders WHERE certificate_number = ? OR lower(buyer_email) LIKE ? OR lower(recipient_name) LIKE ? OR stripe_session_id = ?
         ORDER BY certificate_number DESC LIMIT ? OFFSET ?`,
      )
      .bind(Number.isInteger(n) ? n : -1, like, like, q, limit, offset)
      .all<OrderRow>();
    return results;
  }
  const { results } = await db.prepare('SELECT * FROM orders ORDER BY certificate_number DESC LIMIT ? OFFSET ?').bind(limit, offset).all<OrderRow>();
  return results;
}

export async function setPdfKey(db: SqlDb, id: string, key: string) {
  await db.prepare('UPDATE orders SET pdf_key = ? WHERE id = ?').bind(key, id).run();
}

export async function markEmailSent(db: SqlDb, id: string, at: string) {
  await db.prepare('UPDATE orders SET email_sent_at = ? WHERE id = ?').bind(at, id).run();
}

export async function markDeliverySent(db: SqlDb, id: string, at: string) {
  await db.prepare('UPDATE orders SET delivery_sent_at = ? WHERE id = ? AND delivery_sent_at IS NULL').bind(at, id).run();
}

export async function setPrintStatus(db: SqlDb, id: string, status: string, ref: string | null) {
  await db.prepare('UPDATE orders SET print_status = ?, print_ref = ? WHERE id = ?').bind(status, ref, id).run();
}

export async function markRefundedByPaymentIntent(db: SqlDb, paymentIntent: string, at: string) {
  return db
    .prepare("UPDATE orders SET status = 'refunded', refunded_at = ? WHERE stripe_payment_intent = ? AND status != 'refunded'")
    .bind(at, paymentIntent)
    .run();
}

export async function dueGiftDeliveries(db: SqlDb, today: string, limit = 100): Promise<OrderRow[]> {
  const { results } = await db
    .prepare(
      `SELECT * FROM orders WHERE recipient_email IS NOT NULL AND delivery_sent_at IS NULL AND status = 'paid'
       AND pdf_key IS NOT NULL AND delivery_date <= ? ORDER BY delivery_date, certificate_number LIMIT ?`,
    )
    .bind(today, limit)
    .all<OrderRow>();
  return results;
}

export async function upsertWaitlist(
  db: SqlDb,
  w: { email: string; whoFor: string; fathersDay: boolean; paydirt: boolean },
  at: string,
) {
  await db
    .prepare(
      `INSERT INTO waitlist (email, who_for, fathers_day_reminder, paydirt, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(email) DO UPDATE SET who_for = excluded.who_for,
         fathers_day_reminder = MAX(waitlist.fathers_day_reminder, excluded.fathers_day_reminder),
         paydirt = MAX(waitlist.paydirt, excluded.paydirt), updated_at = excluded.updated_at`,
    )
    .bind(w.email, w.whoFor, w.fathersDay ? 1 : 0, w.paydirt ? 1 : 0, at, at)
    .run();
}

export async function listWaitlist(db: SqlDb) {
  const { results } = await db.prepare('SELECT * FROM waitlist ORDER BY created_at').all<Record<string, unknown>>();
  return results;
}
