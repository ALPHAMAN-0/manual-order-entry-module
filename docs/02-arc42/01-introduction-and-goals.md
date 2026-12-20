# 1. Introduction and Goals

What Order Desk does, what matters most, and for whom.

## Requirements overview

- Find a customer by name or phone number, or create one without leaving the order form.
- Add several products to an order, with price and stock taken from the database.
- Block quantities above the available stock, in the form and in the API.
- Calculate the total, the paid amount and the due amount for full, partial and unpaid orders.
- Save the order with the next order ID and deduct the stock in the same step.
- List all orders, with search and a payment status filter.

The full list is in the [RTM](../05-rtm/README.md). The brief it comes from is restated in
[requirements.md](../05-rtm/requirements.md).

## Quality goals

| Priority | Quality goal | Motivation |
|----------|--------------|------------|
| 1 | Reliability | Wrong stock or payment amounts cost money. The brief lists correct stock deduction and payment calculation first. NFR-02 ([RTM](../05-rtm/README.md#non-functional-requirements)) |
| 2 | Security | Input is checked on the server and queries are safe. NFR-03, NFR-04 ([RTM](../05-rtm/README.md#non-functional-requirements)) |
| 3 | Usability | The form works on a phone and shows loading and error states. NFR-06, NFR-07 ([RTM](../05-rtm/README.md#non-functional-requirements)) |
| 4 | Maintainability | Clean folders and strict types, as the brief asks. NFR-05 ([RTM](../05-rtm/README.md#non-functional-requirements)) |

## Stakeholders

| Role | Expectation |
|------|-------------|
| Admin | Enter an order quickly and trust the stock and amounts shown |
| Developer | Find the rule or query to change in one place |
| Reviewer | Set the project up from the README and check it against the brief |

**Evidence:** `src/app/`, `src/lib/`, `src/server/`
