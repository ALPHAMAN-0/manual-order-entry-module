# arc42: architecture of Order Desk

Order Desk is a small web module for entering manual orders. An admin picks or creates a customer,
adds products, records the payment and saves the order. Saving deducts the stock. It is one Next.js
application with a PostgreSQL database.

| § | Section | Summary |
|---|---------|---------|
| 1 | [Introduction and goals](01-introduction-and-goals.md) | Features, quality goals and stakeholders |
| 2 | [Constraints](02-architecture-constraints.md) | The stack the brief sets, versions and conventions |
| 3 | [Context and scope](03-context-and-scope.md) | One user role, no external systems, what is left out |
| 4 | [Solution strategy](04-solution-strategy.md) | One application, shared rules, the database as the last check |
| 5 | [Building block view](05-building-block-view.md) | Folders and what each one does |
| 6 | [Runtime view](06-runtime-view.md) | Saving an order, two orders at once, creating a customer |
| 7 | [Deployment view](07-deployment-view.md) | Running it locally, commands and variables |
| 8 | [Crosscutting concepts](08-crosscutting-concepts.md) | Validation, errors, money, transactions, tests |
| 9 | [Architecture decisions](09-architecture-decisions.md) | The seven ADRs |
| 10 | [Quality requirements](10-quality-requirements.md) | Testable quality scenarios |
| 11 | [Risks and technical debt](11-risks-and-technical-debt.md) | Known gaps, most important first |
| 12 | [Glossary](12-glossary.md) | Terms used in the code and these docs |

**Quick tour (10 minutes):** §1, §3, §4 and §5.
