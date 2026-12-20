# Order Desk: documentation

Order Desk is a manual order entry and order list module for an ERP system. Admins use it to create
customers, take orders, check stock and record payments. It is built with Next.js, TypeScript and
PostgreSQL.

## The five pillars

| # | Pillar | What it answers | Start here |
|---|--------|-----------------|------------|
| 1 | Docs as Code | How these docs are written, reviewed and kept current | [01-docs-as-code](01-docs-as-code/README.md) |
| 2 | arc42 | The whole architecture, in 12 standard sections | [02-arc42](02-arc42/README.md) |
| 3 | C4 model | Architecture diagrams: context → containers → components → code | [03-c4-model](03-c4-model/README.md) |
| 4 | ADR (MADR) | Why each significant technical decision was made | [04-adr](04-adr/README.md) |
| 5 | RTM | Requirement → design → code → test, and the gaps | [05-rtm](05-rtm/README.md) |

## Where to start

| You are… | Read |
|----------|------|
| Checking the project against the brief | [The brief, restated](05-rtm/requirements.md), then the [traceability matrix](05-rtm/README.md) |
| New to the project | [arc42 §1 Introduction](02-arc42/01-introduction-and-goals.md), then [C4 Level 1](03-c4-model/01-system-context.md) and [Level 2](03-c4-model/02-container.md) |
| About to change the code | [Docs as Code guide](01-docs-as-code/README.md) and [ADR index](04-adr/README.md) |
| Running it | [arc42 §7 Deployment view](02-arc42/07-deployment-view.md) |

## Other documentation

- [The brief, restated](05-rtm/requirements.md): what the assessment asks for, with requirement IDs
- [TDD evidence](tdd-evidence.md): which tests failed first, and what the passing tests prove
- [Screenshots](screenshots/): the running app on a desktop and a phone screen

## Status

| Generated | Commit | Scope |
|-----------|--------|-------|
| 2026-12-20 | `fa5555a` | Hosting on Vercel, Render and Neon |
| 2026-12-20 | `3472c80` | Whole repository |
