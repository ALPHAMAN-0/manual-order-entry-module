---
status: accepted
date: 2026-12-20
decision-makers: project maintainers
---

# Host on Vercel and Render with one Neon database

## Context and Problem Statement

Reviewers should be able to try Order Desk without installing it. Where should the application and
its database run?

## Decision Drivers

* Free plans only
* A managed PostgreSQL that both hosts can reach
* Short distance between the API and the database, because saving an order takes several queries
* Stock stays correct when both hosts are used at the same time

## Considered Options

* Vercel and Render, sharing one Neon database
* One host only
* One database for each host

## Decision Outcome

Chosen option: "Vercel and Render, sharing one Neon database", because a second address keeps the
demo available if one host has a problem, and the row locks of
[ADR-0004](0004-deduct-stock-in-one-transaction-with-row-locks.md) work in the database, whichever
host a request arrives at.

### Consequences

* Good, because everything runs in Singapore, close to Bangladesh and to each other.
* Good, because an order saved on one address appears on the other.
* Bad, because the free Render service sleeps after 15 minutes without visitors, and waking it takes
  about a minute.
* Bad, because connections go through a pooler that keeps no session settings. Timeouts are
  therefore set inside each transaction with `SET LOCAL`, and migrations use a direct connection.
* Bad, because deploys do not run migrations. They are applied by hand first.

### Confirmation

On 2026-12-20, 8 orders were sent at once, 4 to each address, for a product with 2 in stock: 2 were
saved, 6 got a 409, and the stock ended at 0. `tests/integration/db.test.ts` checks that the timeouts
apply inside a transaction and are not sent when connecting.

## Pros and Cons of the Options

### One host only

* Good, because there is less to maintain.
* Bad, because the demo is gone when that host has a problem.

### One database for each host

* Good, because the hosts are independent.
* Bad, because stock and orders differ between the two addresses.

## More Information

Evidence: `vercel.json`, `src/server/db.ts`, `scripts/lib/env.ts`. Steps:
[arc42 §7](../02-arc42/07-deployment-view.md#deploying).
