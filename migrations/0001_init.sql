-- GoldPlots schema (Cloudflare D1 / SQLite)

-- Single-row counter. Certificate numbers come ONLY from here, one per paid order.
CREATE TABLE certificate_counter (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  last_number INTEGER NOT NULL
);
INSERT INTO certificate_counter (id, last_number) VALUES (1, 0);

CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  stripe_session_id TEXT NOT NULL UNIQUE,          -- idempotency key for the webhook
  stripe_payment_intent TEXT,
  certificate_number INTEGER NOT NULL UNIQUE CHECK (certificate_number > 0),
  edition TEXT NOT NULL CHECK (edition IN ('digital', 'print')),
  buyer_email TEXT NOT NULL,
  recipient_name TEXT NOT NULL,
  message TEXT NOT NULL DEFAULT '',
  occasion TEXT NOT NULL DEFAULT 'none',
  recipient_email TEXT,                            -- gift delivery, optional
  delivery_date TEXT,                              -- YYYY-MM-DD, Pacific time
  dispatches_opt_in INTEGER NOT NULL DEFAULT 0,
  paydirt INTEGER NOT NULL DEFAULT 0,
  paydirt_waitlist INTEGER NOT NULL DEFAULT 0,
  amount_total INTEGER,
  currency TEXT,
  shipping_json TEXT,                              -- print edition address from Stripe
  status TEXT NOT NULL DEFAULT 'paid' CHECK (status IN ('paid', 'refunded')),
  pdf_key TEXT,                                    -- R2 object key
  email_sent_at TEXT,
  delivery_sent_at TEXT,
  print_status TEXT,
  print_ref TEXT,
  created_at TEXT NOT NULL,
  refunded_at TEXT
);
CREATE INDEX idx_orders_payment_intent ON orders (stripe_payment_intent);
CREATE INDEX idx_orders_buyer_email ON orders (buyer_email);
CREATE INDEX idx_orders_delivery ON orders (delivery_date) WHERE delivery_sent_at IS NULL AND recipient_email IS NOT NULL;

CREATE TABLE waitlist (
  email TEXT PRIMARY KEY,
  who_for TEXT NOT NULL DEFAULT '',
  fathers_day_reminder INTEGER NOT NULL DEFAULT 0,
  paydirt INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
