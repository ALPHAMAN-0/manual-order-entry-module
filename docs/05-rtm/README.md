# Requirements Traceability Matrix

The requirements come from the assessment brief, restated in [requirements.md](requirements.md).
FR-19 was added during the work. Traced on 2026-12-20 against commit `3472c80`.

**Status legend:** `Implemented` (code exists and does what the requirement says) ·
`Partial` (some of it exists) · `Not implemented` (stated but missing in code) ·
`Unverified` (code exists, but reading it cannot tell whether it works) · `Removed`
(dropped, kept for history).

## Functional requirements

| ID | Requirement | Source | Design | Implementation | Verification | Status |
|----|-------------|--------|--------|----------------|--------------|--------|
| FR-01 | An existing customer can be found by name or phone number | `docs/05-rtm/requirements.md` | [§5](../02-arc42/05-building-block-view.md) | `src/components/order-form/CustomerPicker.tsx`, `src/server/customers.ts` | `tests/integration/customers.test.ts`, `e2e/orders.spec.ts`, `e2e/customer-picker.spec.ts` | Implemented |
| FR-02 | A customer can be created in a dialog with a unique phone number | `docs/05-rtm/requirements.md` | [§6](../02-arc42/06-runtime-view.md#creating-a-customer-from-the-order-form), [ADR-0007](../04-adr/0007-store-phone-numbers-in-one-format.md) | `src/components/order-form/CreateCustomerDialog.tsx`, `src/server/customers.ts` | `tests/integration/customers.test.ts`, `e2e/orders.spec.ts` | Implemented |
| FR-03 | A new customer is selected without losing other form data | `docs/05-rtm/requirements.md` | [§8](../02-arc42/08-crosscutting-concepts.md#form-state) | `src/lib/order-draft.ts`, `src/components/order-form/OrderForm.tsx` | `tests/unit/order-draft.test.ts`, `e2e/orders.spec.ts` | Implemented |
| FR-04 | Product lines can be added and removed | `docs/05-rtm/requirements.md` | [§8](../02-arc42/08-crosscutting-concepts.md#form-state) | `src/lib/order-draft.ts`, `src/components/order-form/LineItems.tsx` | `tests/unit/order-draft.test.ts` | Implemented |
| FR-05 | Each line shows product, stock, unit price, quantity and subtotal | `docs/05-rtm/requirements.md` | [C4 Level 3](../03-c4-model/03-component.md#web-app) | `src/components/order-form/LineItems.tsx`, `src/server/products.ts` | `e2e/orders.spec.ts`, `tests/integration/products.test.ts` | Implemented |
| FR-06 | The form blocks a quantity above the stock | `docs/05-rtm/requirements.md` | [ADR-0006](../04-adr/0006-share-rules-between-form-and-api.md) | `src/lib/order-draft.ts` | `tests/unit/order-draft.test.ts`, `e2e/orders.spec.ts` | Implemented |
| FR-07 | The API rejects a quantity above the stock | `docs/05-rtm/requirements.md` | [ADR-0004](../04-adr/0004-deduct-stock-in-one-transaction-with-row-locks.md) | `src/server/orders.ts` | `tests/integration/orders.test.ts` | Implemented |
| FR-08 | The order total is the sum of the line subtotals | `docs/05-rtm/requirements.md` | [ADR-0005](../04-adr/0005-calculate-money-in-paisa.md) | `src/lib/order-draft.ts`, `src/server/orders.ts` | `tests/unit/order-draft.test.ts`, `tests/integration/orders.test.ts` | Implemented |
| FR-09 | Full, partial and unpaid orders follow the payment rules | `docs/05-rtm/requirements.md` | [ADR-0006](../04-adr/0006-share-rules-between-form-and-api.md) | `src/lib/payment.ts`, `db/migrations/0001_create_order_module.sql` | `tests/unit/payment.test.ts`, `tests/integration/orders.test.ts` | Implemented |
| FR-10 | One of five payment methods is chosen | `docs/05-rtm/requirements.md` | [§12](../02-arc42/12-glossary.md) | `src/components/order-form/PaymentFields.tsx`, `src/lib/types.ts` | `tests/integration/orders.test.ts`, `e2e/orders.spec.ts` | Implemented |
| FR-11 | Orders get sequential IDs from `#ORD-1001` | `docs/05-rtm/requirements.md` | [C4 Level 4](../03-c4-model/04-code.md) | `db/migrations/0001_create_order_module.sql`, `src/server/orders.ts` | `tests/integration/orders.test.ts` | Implemented |
| FR-12 | The order, its lines and its payment details are saved | `docs/05-rtm/requirements.md` | [§6](../02-arc42/06-runtime-view.md#saving-an-order) | `src/server/orders.ts` | `tests/integration/orders.test.ts` | Implemented |
| FR-13 | Saving an order deducts the stock | `docs/05-rtm/requirements.md` | [ADR-0004](../04-adr/0004-deduct-stock-in-one-transaction-with-row-locks.md) | `src/server/orders.ts` | `tests/integration/orders.test.ts`, `e2e/orders.spec.ts` | Implemented |
| FR-14 | The order list shows ID, source, customer, products, quantity, total and payment | `docs/05-rtm/requirements.md` | [§5](../02-arc42/05-building-block-view.md) | `src/components/order-list/OrderTable.tsx`, `src/components/order-list/PaymentBadge.tsx` | `e2e/orders.spec.ts` | Implemented |
| FR-15 | Orders can be searched by order ID, name or phone number | `docs/05-rtm/requirements.md` | [§5](../02-arc42/05-building-block-view.md) | `src/server/orders.ts`, `src/components/order-list/OrderList.tsx` | `tests/integration/orders.test.ts`, `e2e/orders.spec.ts` | Implemented |
| FR-16 | Orders can be filtered by payment status | `docs/05-rtm/requirements.md` | [§5](../02-arc42/05-building-block-view.md) | `src/server/orders.ts`, `src/components/order-list/OrderList.tsx` | `tests/integration/orders.test.ts`, `e2e/orders.spec.ts` | Implemented |
| FR-17 | The API offers the five endpoints of the brief | `docs/05-rtm/requirements.md` | [ADR-0002](../04-adr/0002-use-nextjs-route-handlers-for-the-api.md) | `src/app/api/` | `tests/integration/customers.test.ts`, `tests/integration/products.test.ts`, `tests/integration/orders.test.ts` | Implemented |
| FR-18 | A seed script adds sample products and customers | `docs/05-rtm/requirements.md` | [§7](../02-arc42/07-deployment-view.md#build-and-run) | `scripts/seed.ts`, `scripts/lib/database.ts` | `tests/integration/products.test.ts`, `tests/integration/customers.test.ts` | Implemented |
| FR-19 | The order list is split into pages | Inferred from code | [§5](../02-arc42/05-building-block-view.md) | `src/server/orders.ts`, `src/components/order-list/OrderList.tsx` | `tests/integration/orders.test.ts` | Implemented |

## Non-functional requirements

| ID | Requirement | Source | Design | Implementation | Verification | Status |
|----|-------------|--------|--------|----------------|--------------|--------|
| NFR-01 | Built with Next.js, React, TypeScript, Node.js and PostgreSQL | `docs/05-rtm/requirements.md` | [§2](../02-arc42/02-architecture-constraints.md) | `package.json`, `docker-compose.yml` | None (no automated test) | Implemented |
| NFR-02 | Orders at the same time never oversell or save partly | `docs/05-rtm/requirements.md` | [ADR-0004](../04-adr/0004-deduct-stock-in-one-transaction-with-row-locks.md) | `src/server/orders.ts`, `src/server/db.ts` | `tests/integration/orders.test.ts` | Implemented |
| NFR-03 | All input is validated on the server, with the right status codes | `docs/05-rtm/requirements.md` | [§8](../02-arc42/08-crosscutting-concepts.md#error-handling) | `src/lib/schemas.ts`, `src/server/http.ts` | `tests/integration/customers.test.ts`, `tests/integration/orders.test.ts`, `tests/integration/products.test.ts` | Implemented |
| NFR-04 | Database queries are safe from injection | `docs/05-rtm/requirements.md` | [§8](../02-arc42/08-crosscutting-concepts.md#security-measures) | `src/server/`, `src/lib/search.ts` | `tests/integration/customers.test.ts`, `tests/unit/search.test.ts` | Implemented |
| NFR-05 | Strict TypeScript without `any` | `docs/05-rtm/requirements.md` | [§2](../02-arc42/02-architecture-constraints.md#conventions) | `tsconfig.json`, `eslint.config.mjs`, `src/lib/types.ts` | None (no automated test) | Implemented |
| NFR-06 | The pages fit a phone screen | `docs/05-rtm/requirements.md` | [§10](../02-arc42/10-quality-requirements.md) | `src/components/` | `e2e/orders.spec.ts` | Implemented |
| NFR-07 | The pages show loading and error states | `docs/05-rtm/requirements.md` | [§8](../02-arc42/08-crosscutting-concepts.md#loading-and-error-states) | `src/client/use-api.ts`, `src/components/ui/ErrorAlert.tsx`, `src/components/ui/Skeleton.tsx` | `e2e/orders.spec.ts`, `e2e/loading.spec.ts` | Implemented |
| NFR-08 | No secrets and no `node_modules` in the repository | `docs/05-rtm/requirements.md` | [§7](../02-arc42/07-deployment-view.md#configuration) | `.gitignore`, `.env.example` | None (no automated test) | Implemented |
| NFR-09 | The README explains setup, schema and API | `docs/05-rtm/requirements.md` | [§7](../02-arc42/07-deployment-view.md#build-and-run) | `README.md` | None (no automated test) | Implemented |

## Coverage summary

| Measure | Count |
|---------|-------|
| Requirements | 28 (19 FR, 9 NFR) |
| With an automated test | 24 |
| Implemented / Partial / Not implemented / Unverified / Removed | 28 / 0 / 0 / 0 / 0 |

## Gaps

- **No automated test:** NFR-01, NFR-05, NFR-08 and NFR-09. Lint and type checks cover most of
  NFR-05.
- **Tested in part:** the remove button (FR-04) and the page buttons (FR-19) are tested below the
  interface, not in a browser.
- **Not in the brief and not done:** see [arc42 §11](../02-arc42/11-risks-and-technical-debt.md).
