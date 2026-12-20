# 3. Context and Scope

Who and what Order Desk exchanges data with.

**Diagram:** [C4 Level 1: System Context](../03-c4-model/01-system-context.md)

## Business context

| Actor / partner | What it sends to the system | What it gets back |
|-----------------|-----------------------------|-------------------|
| Admin | Customer details, products, quantities, payment details, search text | Prices, stock, totals, order IDs, the order list, error messages |

## Technical context

| Interface | Protocol / format | Channel |
|-----------|-------------------|---------|
| Pages | HTML over HTTP | `/` and `/orders` |
| REST API | JSON over HTTP | `/api/customers`, `/api/products`, `/api/orders` |
| Database | SQL over TCP | `DATABASE_URL` |

## Scope

**Inside:** customers (search and create), products (list), orders (create and list), stock
deduction, payment records.

**Outside:** login and roles, taking real payments, editing or cancelling orders, restocking and
editing products, and recording later payments for due orders. The brief does not ask for these.

**Evidence:** `src/app/`, `src/app/api/`, `.env.example`
