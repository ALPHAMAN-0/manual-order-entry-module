# Manual Order Entry Module

[![CI](https://github.com/ALPHAMAN-0/manual-order-entry-module/actions/workflows/ci.yml/badge.svg)](https://github.com/ALPHAMAN-0/manual-order-entry-module/actions/workflows/ci.yml)

A small ERP module for entering orders by hand. An admin picks or creates a customer, adds products with live stock checks, records the payment, and saves the order. Saving deducts the stock in the same database transaction. All saved orders are in one searchable list.

Built with Next.js 16, React 19, TypeScript and PostgreSQL.

**Live demo:** [on Vercel](https://manual-order-entry-module.vercel.app) or [on Render](https://manual-order-entry-module.onrender.com). Both use the same Neon database, so an order saved on one shows up on the other. On its free plan, Render sleeps after 15 minutes without visitors, and the next visit takes about a minute.

![Order form with two products and a partial payment](docs/screenshots/03-order-ready.png)

![List of all orders with payment badges](docs/screenshots/06-all-orders.png)

[More screenshots](#screenshots) · [Full documentation](docs/README.md)

## Run it with Docker

Docker is all you need. This starts PostgreSQL, creates the tables, adds the sample and demo data, and starts the app:

```bash
git clone https://github.com/ALPHAMAN-0/manual-order-entry-module.git
cd manual-order-entry-module
cp .env.example .env
docker compose up -d --build
```

Open <http://localhost:3000>. If that port is taken, set `APP_PORT` in `.env`. `docker compose down` stops everything and keeps the data.

## Run it locally

You need Node.js 22.12 or newer (an even-numbered release) and Docker. To use your own PostgreSQL instead of Docker, skip step 3 and set `DATABASE_URL` in `.env`.

```bash
# 1. Install
git clone https://github.com/ALPHAMAN-0/manual-order-entry-module.git
cd manual-order-entry-module
npm install

# 2. Environment variables (the defaults work with step 3)
cp .env.example .env

# 3. Start PostgreSQL in Docker on port 5433
npm run db:up

# 4. Create the tables, then add the sample data
npm run db:migrate
npm run db:seed
npm run db:seed:demo   # optional: more products, customers and 32 orders

# 5. Start the app
npm run dev
```

Open <http://localhost:3000> for the order form and <http://localhost:3000/orders> for the list.

### Environment variables

| Name | Used for |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string for the app, migrations and seed |
| `DATABASE_URL_UNPOOLED` | Optional. A direct connection for migrations and seed, needed when `DATABASE_URL` goes through a connection pooler, as on Neon. |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT` | Settings for the Docker database. Keep them in line with `DATABASE_URL`. |
| `APP_PORT` | Optional. Port of the app when it runs in Docker, 3000 by default. |

`.env` is git-ignored. The password in `.env.example` is a placeholder for local use only.

### Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the app for development |
| `npm run build`, then `npm start` | Build and run the production version |
| `npm run db:migrate` | Apply new migrations. Safe to repeat. |
| `npm run db:seed` | Add 5 products and 2 customers. Safe to repeat: existing rows and stock stay as they are. |
| `npm run db:seed:demo` | Add 10 more products, 8 customers and 32 orders, so the lists have something to show. Never changes existing rows, and does nothing the second time. |
| `npm run docker:up` | Build and start the app and its database in Docker |
| `npm run db:reset` | **Delete all data** and restore the sample data. Only runs on a local database. |
| `npm test` | Unit and API tests |
| `npm run test:coverage` | The same tests with a coverage report |
| `npm run test:e2e` | Browser tests (run `npx playwright install chromium` once first) |
| `npm run screenshots` | Take the screenshots again |
| `npm run lint`, `npm run typecheck` | Static checks |

The tests need PostgreSQL running. They create their own databases, ending in `_test` and `_e2e`, and never touch your development data.

## How it works

### Folder structure

```
db/migrations/     SQL migrations
scripts/           migrate, seed and reset commands
src/app/           pages and API route handlers
src/server/        database access and business operations
src/lib/           rules shared by the browser and the server: payment, money, validation, form state
src/client/        API client and data loading hook
src/components/    order form, order list and basic UI parts
tests/             unit and API tests (Vitest)
e2e/               browser tests (Playwright)
```

### Database schema

```mermaid
erDiagram
  customers ||--o{ orders : places
  orders ||--|{ order_items : contains
  products ||--o{ order_items : "is ordered in"
  customers {
    int id PK
    text name
    text phone UK
    text address
  }
  products {
    int id PK
    text sku UK
    text title
    numeric unit_price
    int stock
  }
  orders {
    int id PK
    text order_code UK
    int customer_id FK
    enum source
    enum payment_status
    enum payment_method
    numeric total_amount
    numeric paid_amount
    numeric due_amount
    timestamptz created_at
  }
  order_items {
    int id PK
    int order_id FK
    int product_id FK
    int line_no
    text product_sku
    text product_title
    numeric unit_price
    int quantity
    numeric line_subtotal
  }
```

- Order IDs come from a sequence that starts at 1001, so the first order is `#ORD-1001`.
- `order_items` keeps a copy of the title, SKU and price, so old orders do not change when a product does.
- `CHECK` constraints enforce the payment rules and stop stock from going below zero, whatever the code does.

### API

| Endpoint | Description | Status codes |
| --- | --- | --- |
| `GET /api/customers?search=` | List or search customers by name or phone (first 50 matches) | 200, 400 |
| `POST /api/customers` | Create a customer: `name`, `phone`, `address` | 201, 400, 409 |
| `GET /api/products` | List products with current stock | 200 |
| `GET /api/orders?search=&paymentStatus=` | List orders, newest first. Also takes `page` and `pageSize`. | 200, 400 |
| `POST /api/orders` | Create an order and deduct stock | 201, 400, 404, 409 |

Any endpoint returns 500 with a general message if something unexpected fails. Success responses are `{ "data": ... }`. Errors always have the same form:

```json
{
  "error": {
    "code": "INSUFFICIENT_STOCK",
    "message": "Not enough stock: 27-inch IPS Monitor (ordered 3, in stock 2).",
    "shortages": [{ "productId": 3, "title": "27-inch IPS Monitor", "requested": 3, "available": 2 }]
  }
}
```

Example order:

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": 1,
    "items": [{ "productId": 1, "quantity": 2 }],
    "paymentStatus": "PARTIAL",
    "paymentMethod": "BKASH",
    "paidAmount": 500
  }'
```

`paymentStatus` is `PAID`, `PARTIAL` or `DUE`. `paymentMethod` is `CASH`, `BKASH`, `NAGAD`, `BANK_TRANSFER` or `POS_CARD`.

### Decisions worth knowing

- **No overselling.** `POST /api/orders` locks the ordered products, checks stock, saves the order and deducts stock in one transaction. A test sends 8 orders at once for 5 items: 5 succeed, 3 get a 409, and stock ends at 0.
- **The server sets the prices.** Prices and totals in a request are never trusted. If the paid amount does not fit the total from the database, the API returns 400.
- **One set of rules.** The form and the API use the same payment function, so they cannot disagree.
- **Exact money.** Amounts are calculated in whole paisa and stored as `NUMERIC`.
- **One phone format.** `+880 1711-000001` and `01711000001` are the same customer. Only Bangladeshi mobile numbers are accepted.

The reasons and alternatives are in the [decision records](docs/04-adr/README.md).

### Deployment

Vercel functions, the Render service and the Neon database all run in Singapore.

| Host | Settings |
| --- | --- |
| Vercel | `vercel.json` sets the region. `DATABASE_URL` comes from the Neon integration. |
| Render | Build: `npm ci --include=dev && npm run build`. Start: `npm start`. Health check: `/orders`. `DATABASE_URL` is the pooled Neon URL. |

Migrations do not run during a deploy. Apply a new one first, with `DATABASE_URL_UNPOOLED` set to the direct Neon URL: `npm run db:migrate`.

### Not included

- There is no login, because the brief does not ask for one. Anyone with the link can use the live demo, so it holds sample data only. Add a login before storing real customers.
- If the connection drops after an order is saved but before the reply arrives, sending it again creates a second order. An idempotency key would fix this.

## Screenshots

| | |
| --- | --- |
| **Search for a customer** ![Customer search results](docs/screenshots/01-search-customer.png) | **Create a customer without losing the order** ![Create customer dialog with a duplicate phone error](docs/screenshots/02-create-customer.png) |
| **Stock check** ![Quantity above the available stock is blocked](docs/screenshots/04-stock-check.png) | **Order saved** ![Message with the new order ID](docs/screenshots/05-order-saved.png) |
| **Search and filter** ![Order list filtered by name and status](docs/screenshots/07-search-and-filter.png) | **On a phone** <br> <img src="docs/screenshots/08-phone-new-order.png" alt="Order form on a phone" width="45%"> <img src="docs/screenshots/09-phone-all-orders.png" alt="Order list on a phone" width="45%"> |
