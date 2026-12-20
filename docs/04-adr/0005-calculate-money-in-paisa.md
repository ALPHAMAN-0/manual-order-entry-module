---
status: accepted
date: 2026-12-20
decision-makers: project maintainers
---

# Calculate money in whole paisa and store NUMERIC

## Context and Problem Statement

Prices can have two decimals. JavaScript numbers cannot hold values like 0.1 exactly, so adding
and comparing taka amounts can be wrong by a tiny fraction. That would break the rule "paid amount
equals order total". How are amounts calculated and stored?

## Considered Options

* Calculate in whole paisa, store `NUMERIC` taka
* Store whole paisa in the database as well
* Use a decimal library

## Decision Outcome

Chosen option: "Calculate in whole paisa, store `NUMERIC` taka", because whole numbers compare
exactly in JavaScript, and `NUMERIC` is exact and readable in PostgreSQL.

### Consequences

* Good, because totals and the payment rules use exact comparisons.
* Good, because the database can check `paid_amount + due_amount = total_amount`.
* Bad, because every amount is converted on the way in and out of the database.

### Confirmation

`tests/unit/money.test.ts` covers the conversion. Amounts are only converted with `toPaisa` and
`fromPaisa` from `src/lib/money.ts`.

## Pros and Cons of the Options

### Store whole paisa in the database as well

* Good, because there is no conversion.
* Bad, because every query and report must remember to divide by 100.

### Use a decimal library

* Good, because it handles any number of decimals.
* Bad, because it adds a dependency for a problem that whole numbers solve.

## More Information

Evidence: `src/lib/money.ts`, `src/server/orders.ts`.
