# The brief, restated

Order Desk was built from a technical assessment brief for a full-stack developer. This page
restates the brief in our own words and gives each point the ID used in the
[traceability matrix](README.md). The original document is not in this repository. Its timing and
contact details are left out.

## Objective

Build the order entry part of an ERP system. An admin selects or creates a customer, adds products
with a live stock check, records the payment, saves the order so that the stock goes down, and sees
all saved orders in one table.

## Technology

| ID | Requirement |
|----|-------------|
| NFR-01 | Next.js, React and TypeScript in the frontend, Node.js in the backend (Route Handlers or a separate service), PostgreSQL as the database |

The brief also asks for Git and GitHub with clear commit messages.

## Sample data

| ID | Requirement |
|----|-------------|
| FR-18 | A seed script or migration adds 3 to 5 products (unique SKU, title, price in BDT, stock) and 2 customers (name, unique phone number, delivery address) |

## Creating an order

**Step 1: customer**

| ID | Requirement |
|----|-------------|
| FR-01 | A searchable dropdown finds existing customers by name or phone number |
| FR-02 | "+ Create New Customer" opens a dialog with name, unique phone number and delivery address, all required |
| FR-03 | Saving the dialog selects the new customer and keeps everything else in the order form |

**Step 2: products and stock**

| ID | Requirement |
|----|-------------|
| FR-04 | Product lines can be added and removed |
| FR-05 | Each line shows a product selector with stock, the available stock, the unit price from the database, a quantity and a read-only subtotal |
| FR-06 | The form blocks a quantity above the available stock |
| FR-07 | The API rejects a quantity above the available stock |

**Step 3: payment**

| ID | Requirement |
|----|-------------|
| FR-08 | The order total is the sum of all line subtotals, calculated automatically |
| FR-09 | Three payment modes with fixed rules (see the table below) |
| FR-10 | The payment method is Cash, bKash, Nagad, Bank Transfer or POS Card |

| Mode | Paid amount | Due amount |
|------|-------------|------------|
| Full Pay | Equal to the total | 0 |
| Partial Pay | Above 0 and below the total | Total minus paid |
| Due / Unpaid | 0 | Equal to the total |

**Step 4: saving**

| ID | Requirement |
|----|-------------|
| FR-11 | Each order gets a sequential or alphanumeric ID such as `#ORD-1001` |
| FR-12 | The order, its lines, payment status, paid amount, due amount and payment method are saved |
| FR-13 | The ordered quantities are deducted from the stock |
| NFR-02 | Saving is safe when orders arrive at the same time, and never leaves a half-saved order. The brief suggests a database transaction |

## Listing orders

| ID | Requirement |
|----|-------------|
| FR-14 | The table shows the order ID with a source badge, customer name and phone, first product "+ N more", total quantity, total price, and a coloured payment badge with method, paid and due amounts |
| FR-15 | Free-text search matches order ID, customer name or phone number |
| FR-16 | A dropdown filters by payment status |

## REST API

| ID | Requirement |
|----|-------------|
| FR-17 | `GET` and `POST /api/customers`, `GET /api/products`, `GET` and `POST /api/orders`, with `search` and `paymentStatus` as query parameters |
| NFR-03 | The server validates all input and uses the status codes 200, 201, 400, 404, 409 (duplicate phone or not enough stock) and 500 |

## Deliverables and evaluation

| ID | Requirement |
|----|-------------|
| NFR-04 | Database queries are safe |
| NFR-05 | Clean folders, proper TypeScript types, no `any` |
| NFR-06 | The interface is clear and responsive. Heavy design is not needed |
| NFR-07 | The interface shows loading and error states |
| NFR-08 | No `.env` files with secrets and no `node_modules` in the repository |
| NFR-09 | A README explains the setup (install, environment variables, migration, seed, run), the database schema and the API |

## Choices where the brief leaves room

| Topic | Choice |
|-------|--------|
| Phone number format | Bangladeshi mobile numbers, stored in one format ([ADR-0007](../04-adr/0007-store-phone-numbers-in-one-format.md)) |
| The same product on two lines | The form prevents it. The API adds the quantities together |
| Products with no stock | Listed, but cannot be selected |
| Payment method for unpaid orders | Still required, as the planned settlement account |
| Long order lists | Split into pages of 20 (FR-19, not in the brief) |
