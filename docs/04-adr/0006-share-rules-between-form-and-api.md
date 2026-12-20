---
status: accepted
date: 2026-12-20
decision-makers: project maintainers
---

# Share the payment rules between the form and the API

## Context and Problem Statement

The brief asks for stock and payment checks in both the form and the API. Two copies of the same
rule drift apart. How can both sides apply one rule, while the server still trusts nothing from
the browser?

## Considered Options

* One set of pure functions in `src/lib/`, used by both sides
* Separate checks in the form and the API
* Server checks only

## Decision Outcome

Chosen option: "One set of pure functions in `src/lib/`, used by both sides", because
`settlePayment` and the money functions have one definition, and the form can show errors
while the user types.

### Consequences

* Good, because the form and the API give the same answer for the same payment.
* Good, because the rules and the form state are tested without a browser.
* Good, because the server still calculates prices and totals from the database.
* Bad, because the stock comparison itself exists twice: the form compares with the stock it
  loaded, and the API compares with the locked row.

### Confirmation

`src/lib/order-draft.ts` and `src/server/orders.ts` both import `settlePayment` from
`src/lib/payment.ts`. Files in `src/lib/` must not import from `src/server/` or `src/components/`.

## More Information

The request schemas in `src/lib/schemas.ts` run only on the server. The browser imports their
types. The customer dialog shows the field errors that the API returns.
