-- Table order matters here: Postgres validates REFERENCES targets at
-- CREATE TABLE time (unlike SQLite, which allows forward references), so
-- pharmacies/medicines must be created before the tables that reference them.

CREATE TABLE IF NOT EXISTS pharmacies (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  address       TEXT NOT NULL,
  latitude      REAL NOT NULL,
  longitude     REAL NOT NULL,
  phone         TEXT,
  opening_hours TEXT,
  services      TEXT,
  created_at    TEXT NOT NULL DEFAULT (to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD HH24:MI:SS'))
);

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('customer', 'pharmacist', 'admin')) DEFAULT 'customer',
  pharmacy_id   INTEGER REFERENCES pharmacies(id) ON DELETE SET NULL,
  created_at    TEXT NOT NULL DEFAULT (to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD HH24:MI:SS'))
);

CREATE TABLE IF NOT EXISTS medicines (
  id            SERIAL PRIMARY KEY,
  brand_name    TEXT NOT NULL,
  generic_name  TEXT NOT NULL,
  description   TEXT,
  created_at    TEXT NOT NULL DEFAULT (to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD HH24:MI:SS'))
);

CREATE TABLE IF NOT EXISTS pharmacy_stock (
  id                   SERIAL PRIMARY KEY,
  pharmacy_id          INTEGER NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
  medicine_id          INTEGER NOT NULL REFERENCES medicines(id) ON DELETE CASCADE,
  availability_status  TEXT NOT NULL CHECK (availability_status IN ('in_stock', 'low_stock', 'out_of_stock')) DEFAULT 'out_of_stock',
  price                REAL,
  last_updated         TEXT NOT NULL DEFAULT (to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD HH24:MI:SS')),
  UNIQUE (pharmacy_id, medicine_id)
);

CREATE TABLE IF NOT EXISTS reservations (
  id              SERIAL PRIMARY KEY,
  pharmacy_id     INTEGER NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
  medicine_id     INTEGER NOT NULL REFERENCES medicines(id) ON DELETE CASCADE,
  customer_name   TEXT NOT NULL,
  customer_phone  TEXT NOT NULL,
  status          TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'rejected', 'cancelled')) DEFAULT 'pending',
  created_at      TEXT NOT NULL DEFAULT (to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD HH24:MI:SS'))
);

CREATE INDEX IF NOT EXISTS idx_medicines_brand_name ON medicines(brand_name);
CREATE INDEX IF NOT EXISTS idx_medicines_generic_name ON medicines(generic_name);
CREATE INDEX IF NOT EXISTS idx_stock_pharmacy ON pharmacy_stock(pharmacy_id);
CREATE INDEX IF NOT EXISTS idx_stock_medicine ON pharmacy_stock(medicine_id);
CREATE INDEX IF NOT EXISTS idx_reservations_pharmacy ON reservations(pharmacy_id);
