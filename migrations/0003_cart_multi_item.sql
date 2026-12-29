-- Cart checkout: one Stripe session can hold several personalized certificates.
-- Each certificate is its own row, keyed by (stripe_session_id, item_index).

CREATE TABLE carts (
  id TEXT PRIMARY KEY,
  items_json TEXT NOT NULL,       -- validated cart items, frozen at checkout
  dispatches_opt_in INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

-- SQLite can't drop a UNIQUE constraint in place, so rebuild the orders table.
CREATE TABLE orders_new (
  id TEXT PRIMARY KEY,
  stripe_session_id TEXT NOT NULL,
  item_index INTEGER NOT NULL DEFAULT 0 CHECK (item_index >= 0),
  stripe_payment_intent TEXT,
  certificate_number INTEGER NOT NULL UNIQUE CHECK (certificate_number > 0),
  edition TEXT NOT NULL CHECK (edition IN ('digital', 'print')),
  buyer_email TEXT NOT NULL,
  recipient_name TEXT NOT NULL,
  message TEXT NOT NULL DEFAULT '',
  occasion TEXT NOT NULL DEFAULT 'none',
  recipient_email TEXT,
  delivery_date TEXT,
  dispatches_opt_in INTEGER NOT NULL DEFAULT 0,
  paydirt INTEGER NOT NULL DEFAULT 0,
  paydirt_waitlist INTEGER NOT NULL DEFAULT 0,
  amount_total INTEGER,
  currency TEXT,
  shipping_json TEXT,
  status TEXT NOT NULL DEFAULT 'paid' CHECK (status IN ('paid', 'refunded')),
  pdf_key TEXT,
  email_sent_at TEXT,
  delivery_sent_at TEXT,
  print_status TEXT,
  print_ref TEXT,
  created_at TEXT NOT NULL,
  refunded_at TEXT,
  dedication TEXT NOT NULL DEFAULT 'presented' CHECK (dedication IN ('presented', 'honor', 'memory')),
  commemorated_date TEXT,
  UNIQUE (stripe_session_id, item_index)
);

INSERT INTO orders_new (id, stripe_session_id, item_index, stripe_payment_intent, certificate_number, edition, buyer_email,
  recipient_name, message, occasion, recipient_email, delivery_date, dispatches_opt_in, paydirt, paydirt_waitlist,
  amount_total, currency, shipping_json, status, pdf_key, email_sent_at, delivery_sent_at, print_status, print_ref,
  created_at, refunded_at, dedication, commemorated_date)
SELECT id, stripe_session_id, 0, stripe_payment_intent, certificate_number, edition, buyer_email,
  recipient_name, message, occasion, recipient_email, delivery_date, dispatches_opt_in, paydirt, paydirt_waitlist,
  amount_total, currency, shipping_json, status, pdf_key, email_sent_at, delivery_sent_at, print_status, print_ref,
  created_at, refunded_at, dedication, commemorated_date
FROM orders;

DROP TABLE orders;
ALTER TABLE orders_new RENAME TO orders;

CREATE INDEX idx_orders_session ON orders (stripe_session_id);
CREATE INDEX idx_orders_payment_intent ON orders (stripe_payment_intent);
CREATE INDEX idx_orders_buyer_email ON orders (buyer_email);
CREATE INDEX idx_orders_delivery ON orders (delivery_date) WHERE delivery_sent_at IS NULL AND recipient_email IS NOT NULL;
