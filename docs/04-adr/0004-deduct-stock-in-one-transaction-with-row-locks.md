---
status: accepted
date: 2026-12-20
decision-makers: project maintainers
---

# Deduct stock in one transaction with row locks

## Context and Problem Statement

Two admins can order the last items at the same moment. If both requests read the stock before
either one deducts it, the shop sells more than it has. How is this prevented?

## Decision Drivers

* Stock never goes below zero
* No order without its lines, and no deduction without an order
* The error says which product is short and by how much

## Considered Options

* Lock the product rows with `SELECT ... FOR UPDATE`, in id order
* A conditional update: `SET stock = stock - n WHERE stock >= n`
* SERIALIZABLE isolation with retries

## Decision Outcome

Chosen option: "Lock the product rows with `SELECT ... FOR UPDATE`, in id order", because prices
and stock are read once, stay correct until the commit, and every shortage can be reported
together.

### Consequences

* Good, because a second order for the same product waits and then sees the new stock.
* Good, because the fixed lock order prevents deadlocks between orders that share products.
* Bad, because orders for one popular product are saved one after another. A 5 second lock
  timeout limits the wait.
* Neutral, because order IDs come from a sequence, so a rolled back insert leaves a gap.

### Confirmation

`tests/integration/orders.test.ts` sends 8 orders at once for a product with 5 in stock and
expects exactly 5 to succeed, and sends orders with products in opposite order to check for
deadlocks. The constraint `products_stock_not_negative` is the last line of defence.

## Pros and Cons of the Options

### A conditional update

* Good, because it needs no separate lock step.
* Bad, because a failed update does not say how much stock was left.

### SERIALIZABLE isolation with retries

* Good, because the database finds every conflict.
* Bad, because the code must retry failed transactions.

## More Information

Evidence: `src/server/orders.ts`, `src/server/db.ts`.
