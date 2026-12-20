-- Customers, products, orders and order lines for the manual order entry module.
-- The payment rules and "stock never goes below zero" are also enforced here, so
-- no code path can store an order that breaks them.

CREATE TYPE payment_status AS ENUM ('PAID', 'PARTIAL', 'DUE');
CREATE TYPE payment_method AS ENUM ('CASH', 'BKASH', 'NAGAD', 'BANK_TRANSFER', 'POS_CARD');
CREATE TYPE order_source AS ENUM ('ADMIN_MANUAL');

CREATE TABLE customers (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       TEXT        NOT NULL CHECK (btrim(name) <> ''),
  phone      TEXT        NOT NULL CONSTRAINT customers_phone_key UNIQUE,
  address    TEXT        NOT NULL CHECK (btrim(address) <> ''),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE products (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sku        TEXT           NOT NULL UNIQUE,
  title      TEXT           NOT NULL CHECK (btrim(title) <> ''),
  unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price > 0),
  stock      INTEGER        NOT NULL CONSTRAINT products_stock_not_negative CHECK (stock >= 0),
  created_at TIMESTAMPTZ    NOT NULL DEFAULT now()
);

CREATE SEQUENCE order_code_seq START WITH 1001;

CREATE TABLE orders (
  id             INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_code     TEXT           NOT NULL UNIQUE DEFAULT ('ORD-' || nextval('order_code_seq')),
  customer_id    INTEGER        NOT NULL REFERENCES customers (id),
  source         order_source   NOT NULL DEFAULT 'ADMIN_MANUAL',
  payment_status payment_status NOT NULL,
  payment_method payment_method NOT NULL,
  total_amount   NUMERIC(14, 2) NOT NULL CHECK (total_amount > 0),
  paid_amount    NUMERIC(14, 2) NOT NULL CHECK (paid_amount >= 0),
  due_amount     NUMERIC(14, 2) NOT NULL CHECK (due_amount >= 0),
  created_at     TIMESTAMPTZ    NOT NULL DEFAULT now(),
  CONSTRAINT orders_paid_plus_due_is_total CHECK (paid_amount + due_amount = total_amount),
  CONSTRAINT orders_status_matches_amounts CHECK (
    CASE payment_status
      WHEN 'PAID'    THEN paid_amount = total_amount
      WHEN 'PARTIAL' THEN paid_amount > 0 AND paid_amount < total_amount
      WHEN 'DUE'     THEN paid_amount = 0
    END
  )
);

ALTER SEQUENCE order_code_seq OWNED BY orders.order_code;

-- Title, SKU and price are copied from the product, so old orders do not change
-- when a product is renamed or repriced.
CREATE TABLE order_items (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id      INTEGER        NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  product_id    INTEGER        NOT NULL REFERENCES products (id),
  line_no       INTEGER        NOT NULL CHECK (line_no > 0),
  product_sku   TEXT           NOT NULL,
  product_title TEXT           NOT NULL,
  unit_price    NUMERIC(12, 2) NOT NULL CHECK (unit_price > 0),
  quantity      INTEGER        NOT NULL CHECK (quantity > 0),
  line_subtotal NUMERIC(14, 2) NOT NULL,
  CONSTRAINT order_items_subtotal_is_price_times_quantity
    CHECK (line_subtotal = unit_price * quantity),
  UNIQUE (order_id, line_no),
  UNIQUE (order_id, product_id)
);

CREATE INDEX orders_customer_id_idx ON orders (customer_id);
CREATE INDEX orders_payment_status_idx ON orders (payment_status, id DESC);
CREATE INDEX order_items_product_id_idx ON order_items (product_id);
