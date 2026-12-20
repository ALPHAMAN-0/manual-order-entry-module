# 11. Risks and Technical Debt

Known gaps, most important first.

| ID | Risk or debt | Evidence | Impact | Suggested mitigation |
|----|--------------|----------|--------|----------------------|
| R-1 | No login. The brief does not ask for one | `src/app/api/` | Anyone with the address of the live demo can read its data and create orders. It holds sample data only | Add authentication before real customers are stored |
| R-2 | A repeated request can create a second order | `src/server/orders.ts` has no idempotency key | If the answer gets lost and the admin saves again, the order and the stock deduction happen twice | Send a unique key with each form and store it with a UNIQUE constraint |
| R-3 | The phone rule accepts only Bangladeshi mobile numbers | `src/lib/phone.ts` | Customers with a landline or foreign number cannot be added | Use a phone number library if this is needed ([ADR-0007](../04-adr/0007-store-phone-numbers-in-one-format.md)) |
| R-4 | Customer search shows at most 50 matches and does not say so | `src/server/customers.ts` | A customer can be missing from a very broad search | Show a hint to type more |
| R-5 | Order IDs can skip a number | `order_code_seq` in `db/migrations/0001_create_order_module.sql` | A sequence does not go back after a rollback. IDs stay unique and increasing | Accept it, or use a counter row if gaps are not allowed |
| R-6 | Very large totals return 500 | `total_amount NUMERIC(14, 2)` | Only when price times quantity reaches about 10^12 BDT | Limit the total in the API and answer with 400 |
| R-7 | Migrations have no "down" step | `scripts/lib/database.ts` | Undoing a schema change needs a new migration | Write a new migration that reverses the change |
| R-8 | Deploys do not run migrations | `package.json`, `vercel.json` | New code can go live before its schema change | Apply migrations first ([arc42 §7](07-deployment-view.md#deploying)), or add a release step |

**Evidence:** files named in the table
