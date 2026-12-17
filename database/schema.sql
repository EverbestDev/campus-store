CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY,
  name          TEXT    NOT NULL,
  email         TEXT    NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT    NOT NULL,
  role          TEXT    NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  balance_kobo  INTEGER NOT NULL DEFAULT 0 CHECK (balance_kobo >= 0),
  created_at    TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS products (
  id          INTEGER PRIMARY KEY,
  name        TEXT    NOT NULL,
  description TEXT    NOT NULL DEFAULT '',
  category    TEXT    NOT NULL,
  image       TEXT    NOT NULL DEFAULT '',
  price_kobo  INTEGER NOT NULL CHECK (price_kobo > 0),
  stock       INTEGER NOT NULL CHECK (stock >= 0),
  active      INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  created_at  TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS orders (
  id             INTEGER PRIMARY KEY,
  user_id        INTEGER NOT NULL REFERENCES users(id),
  total_kobo     INTEGER NOT NULL CHECK (total_kobo > 0),
  checkout_token TEXT    NOT NULL,
  created_at     TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
  UNIQUE (user_id, checkout_token)
);

CREATE TABLE IF NOT EXISTS order_items (
  order_id        INTEGER NOT NULL REFERENCES orders(id),
  product_id      INTEGER NOT NULL REFERENCES products(id),
  product_name    TEXT    NOT NULL,
  unit_price_kobo INTEGER NOT NULL CHECK (unit_price_kobo > 0),
  quantity        INTEGER NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (order_id, product_id)
);

CREATE TABLE IF NOT EXISTS payments (
  id          INTEGER PRIMARY KEY,
  order_id    INTEGER NOT NULL UNIQUE REFERENCES orders(id),
  reference   TEXT    NOT NULL UNIQUE,
  method      TEXT    NOT NULL DEFAULT 'wallet',
  amount_kobo INTEGER NOT NULL CHECK (amount_kobo > 0),
  status      TEXT    NOT NULL CHECK (status IN ('pending', 'verified')),
  created_at  TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS wallet_transactions (
  id          INTEGER PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(id),
  amount_kobo INTEGER NOT NULL CHECK (amount_kobo <> 0),
  reference   TEXT    NOT NULL UNIQUE,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS sessions (
  id_hash    TEXT    PRIMARY KEY,
  user_id    INTEGER REFERENCES users(id),
  cart       TEXT    NOT NULL DEFAULT '{}',
  expires_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_wallet_user ON wallet_transactions(user_id);

CREATE TABLE IF NOT EXISTS gateway_transactions (
  reference      TEXT    PRIMARY KEY,
  user_id        INTEGER NOT NULL REFERENCES users(id),
  checkout_token TEXT    NOT NULL,
  amount_kobo    INTEGER NOT NULL CHECK (amount_kobo > 0),
  status         TEXT    NOT NULL DEFAULT 'created'
                 CHECK (status IN ('created', 'otp_required', 'authorized', 'captured', 'voided')),
  card_brand     TEXT,
  card_last4     TEXT,
  otp            TEXT,
  otp_attempts   INTEGER NOT NULL DEFAULT 0,
  failure_reason TEXT,
  expires_at     INTEGER NOT NULL,
  created_at     TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);
