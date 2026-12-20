---
status: accepted
date: 2026-12-20
decision-makers: project maintainers
---

# Use plain SQL migrations with node-postgres

## Context and Problem Statement

The order flow depends on PostgreSQL features: row locks, CHECK constraints, a sequence and enum
types. How should the schema be created and queried?

## Decision Drivers

* Exact control over locking and transactions
* Business rules enforced by the database as well as the code
* A short setup for reviewers

## Considered Options

* SQL migration files with node-postgres (`pg`)
* Prisma
* Drizzle ORM

## Decision Outcome

Chosen option: "SQL migration files with node-postgres", because every lock and constraint is
visible in the SQL, and the schema is small enough that an ORM saves little.

### Consequences

* Good, because `SELECT ... FOR UPDATE` and the CHECK constraints are written directly.
* Good, because there is no code generation step.
* Bad, because row types are written by hand and can drift from the schema. The integration tests
  run every query against a real PostgreSQL to catch this.
* Bad, because the project maintains its own small migration runner, with no "down" migrations.

### Confirmation

All SQL is in `db/migrations/`, `src/server/` and `scripts/lib/database.ts`. Values are always
passed as parameters, never joined into the SQL text.

## Pros and Cons of the Options

### Prisma

* Good, because it generates types and migrations.
* Bad, because row locks need raw SQL, and CHECK constraints need hand-edited migrations.

### Drizzle ORM

* Good, because it is typed and close to SQL.
* Neutral, because it supports row locks, but adds a schema definition next to the SQL.

## More Information

Evidence: `db/migrations/0001_create_order_module.sql`, `scripts/lib/database.ts`,
`src/server/db.ts`.
