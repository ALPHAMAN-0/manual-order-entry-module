---
status: accepted
date: 2026-12-20
decision-makers: project maintainers
---

# Use Next.js Route Handlers for the API

## Context and Problem Statement

The brief allows either Next.js Route Handlers or a separate Express / Node.js service for the
REST API. The module has two pages and five endpoints. Where should the API live?

## Decision Drivers

* One command to install and run the whole module
* The form and the API need the same types and rules
* Five endpoints, no background work

## Considered Options

* Next.js Route Handlers in the same application
* A separate Express service

## Decision Outcome

Chosen option: "Next.js Route Handlers in the same application", because one project serves the
pages and the API, and both can import the same files from `src/lib/`.

### Consequences

* Good, because there is one build, one process and no CORS setup.
* Good, because the handlers are plain functions, so tests call them without starting a server.
* Bad, because the API cannot be scaled or released separately from the pages.

### Confirmation

Route files in `src/app/api/` only parse the request and call `src/server/`. Business logic in a
route file should fail code review.

## Pros and Cons of the Options

### A separate Express service

* Good, because the API could be reused and deployed alone.
* Bad, because it needs a second process, CORS and a way to share types.

## More Information

Evidence: `src/app/api/`, `src/server/http.ts`. Moving to Express later would mean rewriting only
the three route files and `src/server/http.ts`.
