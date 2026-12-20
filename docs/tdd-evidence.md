# TDD evidence

How the tests came before the code, and what they prove. All results were measured on 2026-12-20.
There was no separate plan file: the user journeys come from the
[restated brief](05-rtm/requirements.md).

## User journeys

1. As an admin, I want to find or create a customer inside the order form, so that I do not lose
   what I already entered.
2. As an admin, I want to add products and see the stock, so that I never promise items we do not
   have.
3. As an admin, I want to record full, partial or no payment, so that the due amount is always
   right.
4. As an admin, I want to search and filter saved orders, so that I can answer a customer quickly.

## Task report

| Task | RED | GREEN |
|------|-----|-------|
| Payment rules, form state, REST API | Commit `c6610d5`: `npx vitest run` failed in all 7 test files, because the modules did not exist yet | Commits `4ce840e` and `e0b9f17`: 115 of 115 tests passed |
| List of missing fields in the form | The new `problems` test failed: expected a list, got `undefined` | Commit `567e71b`: 116 of 116 tests passed |
| Order form and order list in the browser | Commit `f5c0af3`, see the note below | Commit `2b63bcd`: `npx playwright test`, 7 of 7 tests passed |
| Customer picker, focus and dialog fixes after a code review | Commit `337a65f`: `npx playwright test customer-picker`, 4 of 4 new tests failed, each on its own assertion | Commit `c593c7a`: `npx playwright test`, 11 of 11 tests passed |
| Timeouts behind a connection pooler, safe database scripts | Commit `453727c`: 7 of 8 new tests failed. The scripts' two functions did not exist, and the connection still sent its timeouts | Commit `02309e5`: 124 of 124 tests passed |
| Skeletons, order form and order list fixes | Commit `6280ad0`: 7 of 7 new browser tests and 3 new unit tests failed, each on its own assertion | Commit `a7e9ff9`: `npx playwright test`, 18 of 18 tests passed |
| Demo data, database certificate check | Commit `6280ad0`: both new test files failed, because the modules did not exist yet | Commits `8f39aca` and `67d100c`: 138 of 138 tests passed |

While the demo data was being written, its date test failed once more: the start time lost its
microseconds in JavaScript, so a demo order could be dated before an existing one. The time now stays
in PostgreSQL. One new browser test had to be corrected as well, because Playwright does not click a
button that is marked as disabled.

**Note on the browser tests.** The first run failed only because Playwright's Chromium was not
installed, so it proved nothing. The check was repeated later on a separate copy of commit
`f5c0af3`. There the run stopped before any test started: the `/orders` page did not exist, so the
test server never became ready. This shows that the interface was missing. It does not show each
browser test failing on its own.

## Test specification

| # | What is guaranteed | Test file | Type | Result |
|---|--------------------|-----------|------|--------|
| 1 | Each payment mode accepts only the amounts the brief allows, including the limits | `tests/unit/payment.test.ts` | unit | PASS |
| 2 | Selecting a customer changes nothing else in the form | `tests/unit/order-draft.test.ts` | unit | PASS |
| 3 | Amounts are added without rounding errors | `tests/unit/money.test.ts` | unit | PASS |
| 4 | Saving an order stores its lines and deducts the stock | `tests/integration/orders.test.ts` | integration | PASS |
| 5 | A rejected order changes no stock and saves nothing | `tests/integration/orders.test.ts` | integration | PASS |
| 6 | 8 orders at once for 5 items give 5 saved orders and 3 conflicts | `tests/integration/orders.test.ts` | integration | PASS |
| 7 | Orders with the same products in opposite order do not deadlock | `tests/integration/orders.test.ts` | integration | PASS |
| 8 | Prices sent by the browser are ignored | `tests/integration/orders.test.ts` | integration | PASS |
| 9 | A phone number in another spelling still counts as a duplicate | `tests/integration/customers.test.ts` | integration | PASS |
| 10 | A server error does not leak details | `tests/integration/products.test.ts` | integration | PASS |
| 11 | Creating a customer in the dialog keeps products, quantities and payment | `e2e/orders.spec.ts` | browser | PASS |
| 12 | Search and filter show the right orders | `e2e/orders.spec.ts` | browser | PASS |
| 13 | The pages fit a 375 pixel wide screen | `e2e/orders.spec.ts` | browser | PASS |
| 14 | The customer dialog cannot be closed while it is saving | `e2e/customer-picker.spec.ts` | browser | PASS |
| 15 | A failed customer search leaves no outdated results to choose from | `e2e/customer-picker.spec.ts` | browser | PASS |
| 16 | The arrow keys keep the highlighted customer visible | `e2e/customer-picker.spec.ts` | browser | PASS |
| 17 | Keyboard focus stays on "Save order" when saving fails | `e2e/customer-picker.spec.ts` | browser | PASS |
| 18 | Database timeouts apply in every transaction, also behind a connection pooler | `tests/integration/db.test.ts` | integration | PASS |
| 19 | Migrations use the direct connection, and remote databases are recognised | `tests/unit/env.test.ts` | unit | PASS |
| 20 | Skeletons show until the data arrives, and fit a phone screen | `e2e/loading.spec.ts` | browser | PASS |
| 21 | Clearing a search never claims that there are no orders | `e2e/loading.spec.ts` | browser | PASS |
| 22 | The form cannot be changed while the order is being saved | `e2e/orders.spec.ts` | browser | PASS |
| 23 | The order summary stays on screen in a long order | `e2e/orders.spec.ts` | browser | PASS |
| 24 | An amount that is not a plain number gets its own message | `tests/unit/order-draft.test.ts` | unit | PASS |
| 25 | Demo data leaves existing rows alone and is added only once | `tests/integration/demo-data.test.ts` | integration | PASS |
| 26 | The certificate of a remote database is checked | `tests/unit/database-url.test.ts` | unit | PASS |

## Coverage and known gaps

`npm run test:coverage`, measured with all 138 unit and API tests:

| Statements | Branches | Functions | Lines |
|------------|----------|-----------|-------|
| 96.29% | 94.32% | 98.71% | 97.29% |

These numbers cover `src/lib`, `src/server` and `src/app/api` only. The React components are
checked by the browser tests and are not part of the numbers. Untested parts are listed under
"Gaps" in the [traceability matrix](05-rtm/README.md#gaps).
