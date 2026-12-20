# 8. Crosscutting Concepts

Ideas that apply in more than one part of the code.

## Domain model

Customers place orders, and orders contain lines for products. See
[C4 Level 4](../03-c4-model/04-code.md). Lines copy the title, SKU and price, so old orders do not
change when a product does.

## Persistence and transactions

`withTransaction` in `src/server/db.ts` commits when its callback returns and rolls back when it
throws. Creating an order is the only operation that needs it. The pool has at most 10 connections,
a 5 second lock timeout and a 15 second statement timeout. The timeouts are set with `SET LOCAL`
inside each transaction, because connection poolers ignore them when connecting. The pool is kept on
`globalThis`, so a reload in development does not open new connections. A connection that cannot even
roll back is closed instead of going back to the pool. Migrations run once each, in file name
order, and an advisory lock stops two runs from overlapping (`scripts/lib/database.ts`).

## Input validation

Every request is checked with a zod schema from `src/lib/schemas.ts` before it reaches a service.
The schemas also limit lengths and number ranges, so a value that PostgreSQL cannot store is
answered with 400. The database constraints repeat the most important rules.

## Error handling

Services throw an `AppError` with a status, a code and a message. The `handle` function in
`src/server/http.ts` turns it into JSON. Any other error is logged on the server and answered with
500 and a general message, so no details leak.

| Status | When |
|--------|------|
| 400 | Invalid JSON, invalid fields, or a payment that breaks the rules |
| 404 | Unknown customer or product |
| 409 | Phone number already used, or not enough stock |
| 500 | Anything unexpected |

## Money

Amounts are calculated in whole paisa and stored as `NUMERIC`. See
[ADR-0005](../04-adr/0005-calculate-money-in-paisa.md).

## Security measures

All values are passed as query parameters, and search text is escaped for `LIKE`. Prices and totals
from the browser are never used. `withVerifiedTls` in `src/lib/database-url.ts` makes sure that the
certificate of a remote database is checked. `.env` files are ignored by Git. There is no login
([§11](11-risks-and-technical-debt.md)).

## Form state

The order form keeps its state in one reducer (`src/lib/order-draft.ts`). Totals and errors are
calculated from that state and never stored. While an order is being saved, the form ignores
changes, because it is emptied afterwards. The save button is marked with `aria-disabled` instead of
`disabled`, so it keeps the keyboard focus. The customer dialog has its own state and its own
`<form>`, so opening, saving or closing it cannot reset the order.

## Loading and error states

`useApi` in `src/client/use-api.ts` gives every screen the same loading, error and "Try again"
behaviour. It cancels older requests, so a slow answer cannot replace a newer one. Requests wait
200 ms only while someone is typing.

The first load shows a skeleton with the same layout as the content, so nothing jumps when the data
arrives. Screen readers get a short text instead, and the animation stops when the system asks for
reduced motion. Later loads keep the old rows visible and dim them.

## Testing approach

Unit tests cover the rules in `src/lib/`. Integration tests call the route handlers against a real
PostgreSQL. Browser tests cover the main flows with Playwright. See
[TDD evidence](../tdd-evidence.md).

**Evidence:** `src/server/`, `src/lib/`, `src/client/`, `tests/`, `e2e/`
