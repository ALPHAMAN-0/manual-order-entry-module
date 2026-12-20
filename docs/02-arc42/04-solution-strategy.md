# 4. Solution Strategy

The main ideas behind the design.

| Goal or problem | Approach | Decision |
|-----------------|----------|----------|
| Small module, simple setup | One Next.js application for the pages and the API | [ADR-0002](../04-adr/0002-use-nextjs-route-handlers-for-the-api.md) |
| Full control over locks and constraints | SQL files and `pg`, no ORM | [ADR-0003](../04-adr/0003-use-plain-sql-with-node-postgres.md) |
| Reliability: no overselling, no partial orders | One transaction, product rows locked in id order | [ADR-0004](../04-adr/0004-deduct-stock-in-one-transaction-with-row-locks.md) |
| Reliability: exact amounts | Whole paisa in code, `NUMERIC` in the database | [ADR-0005](../04-adr/0005-calculate-money-in-paisa.md) |
| Maintainability: one definition of each rule | Pure functions in `src/lib/`, used by the form and the API | [ADR-0006](../04-adr/0006-share-rules-between-form-and-api.md) |
| Unique phone numbers | One stored format | [ADR-0007](../04-adr/0007-store-phone-numbers-in-one-format.md) |
| Security: trust nothing from the browser | The API reads prices from the database and calculates totals itself | [ADR-0006](../04-adr/0006-share-rules-between-form-and-api.md) |
| Usability: keep what the user typed | The customer dialog has its own form and state, outside the order form | [§8 Form state](08-crosscutting-concepts.md#form-state) |

**Evidence:** `src/`, `db/migrations/`
