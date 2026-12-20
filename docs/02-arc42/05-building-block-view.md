# 5. Building Block View

How the code is divided, from the outside in.

## Level 1: the whole system

Diagram: [C4 Level 2](../03-c4-model/02-container.md)

| Building block | Responsibility | Source path |
|----------------|----------------|-------------|
| Web App | Order form and order list | `src/app/`, `src/components/`, `src/client/` |
| API Server | REST API, stock and payment rules | `src/app/api/`, `src/server/`, `src/lib/` |
| Database Scripts | Migrate, seed and reset | `scripts/` |
| Database | Stores the data and enforces the constraints | `db/migrations/` |

## Level 2: inside the API Server

Diagram: [C4 Level 3, API Server](../03-c4-model/03-component.md#api-server)

| Building block | Responsibility | Source path |
|----------------|----------------|-------------|
| Route Handlers | Parse the request, call a service, return JSON | `src/app/api/` |
| HTTP Helpers | Validation errors, status codes, response format | `src/server/http.ts`, `src/server/errors.ts` |
| Customer Service | Search and create customers | `src/server/customers.ts` |
| Product Service | List products with stock | `src/server/products.ts` |
| Order Service | Create and list orders | `src/server/orders.ts` |
| Shared Rules | Schemas, money, payment, phone and search rules | `src/lib/` |
| Database Access | Connection pool and transactions | `src/server/db.ts` |

## Level 2: inside the Web App

Diagram: [C4 Level 3, Web App](../03-c4-model/03-component.md#web-app)

| Building block | Responsibility | Source path |
|----------------|----------------|-------------|
| Order Form | The order entry page | `src/components/order-form/` |
| Order List | The order list page | `src/components/order-list/` |
| Order Draft | Form state, totals and error messages | `src/lib/order-draft.ts` |
| API Client | Requests with loading, error and reload | `src/client/` |
| UI parts | Button, field, panel, error message, skeleton | `src/components/ui/` |

## Important interfaces

- **REST API:** success is `{ data }`, plus `{ meta }` for pages. Errors are
  `{ error: { code, message } }`, with `fields` or `shortages` when they help.
- **Dependencies point one way:** `src/lib/` imports from neither `src/server/` nor
  `src/components/`.

**Evidence:** `src/`, `scripts/`
