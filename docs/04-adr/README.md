# Architecture Decision Records

This folder records the significant technical decisions of Order Desk in the
[MADR](https://adr.github.io/madr/) format: one file per decision, numbered, never deleted.

| ADR | Title | Status | Date |
|-----|-------|--------|------|
| [0001](0001-use-markdown-architectural-decision-records.md) | Use Markdown Architectural Decision Records | accepted | 2026-12-20 |
| [0002](0002-use-nextjs-route-handlers-for-the-api.md) | Use Next.js Route Handlers for the API | accepted | 2026-12-20 |
| [0003](0003-use-plain-sql-with-node-postgres.md) | Use plain SQL migrations with node-postgres | accepted | 2026-12-20 |
| [0004](0004-deduct-stock-in-one-transaction-with-row-locks.md) | Deduct stock in one transaction with row locks | accepted | 2026-12-20 |
| [0005](0005-calculate-money-in-paisa.md) | Calculate money in whole paisa and store NUMERIC | accepted | 2026-12-20 |
| [0006](0006-share-rules-between-form-and-api.md) | Share the payment rules between the form and the API | accepted | 2026-12-20 |
| [0007](0007-store-phone-numbers-in-one-format.md) | Store phone numbers in one format | accepted | 2026-12-20 |
| [0008](0008-host-on-vercel-and-render-with-one-neon-database.md) | Host on Vercel and Render with one Neon database | accepted | 2026-12-20 |

## Adding a decision

1. Copy [template.md](template.md) to the next free number: `NNNN-short-title.md`.
2. Fill it in with `status: proposed` and open a pull request with the code change.
3. Set `status: accepted` when the pull request is merged, and add a row to this table and to
   [arc42 §9](../02-arc42/09-architecture-decisions.md).
4. To change an accepted decision, write a new ADR and set the old one to
   `superseded by ADR-NNNN`. Do not edit the old ADR's content.
