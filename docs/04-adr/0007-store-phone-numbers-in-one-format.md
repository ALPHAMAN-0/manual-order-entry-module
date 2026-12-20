---
status: accepted
date: 2026-12-20
decision-makers: project maintainers
---

# Store phone numbers in one format

## Context and Problem Statement

A customer's phone number must be unique. People write the same number with a country code, spaces
or dashes, and a plain UNIQUE constraint would treat each spelling as a new number. How is
uniqueness made real?

## Considered Options

* Convert to one format (`01XXXXXXXXX`) and accept only Bangladeshi mobile numbers
* Store the text as typed
* Store international numbers with a phone number library

## Decision Outcome

Chosen option: "Convert to one format (`01XXXXXXXXX`) and accept only Bangladeshi mobile
numbers", because all prices are in BDT and delivery is inside Bangladesh (inferred), and a short
rule needs no library.

### Consequences

* Good, because a number with and without the country code counts as a duplicate.
* Good, because search applies the same clean-up, so both spellings find the customer.
* Bad, because landline and foreign numbers are rejected.

### Confirmation

`tests/unit/search.test.ts` covers the formats, and `tests/integration/customers.test.ts` checks
that a second spelling of a used number returns 409.

## Pros and Cons of the Options

### Store the text as typed

* Good, because any number is accepted.
* Bad, because duplicates get through.

### Store international numbers with a phone number library

* Good, because it supports every country.
* Bad, because it adds a large dependency for a case the brief does not mention.

## More Information

Evidence: `src/lib/phone.ts`, the constraint `customers_phone_key` in
`db/migrations/0001_create_order_module.sql`.
