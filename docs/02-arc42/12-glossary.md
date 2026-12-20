# 12. Glossary

Terms used in the code and in these docs.

| Term | Definition |
|------|------------|
| ADR | Architecture Decision Record: one significant decision with its reasons |
| Admin-Manual | The source of an order that an admin typed in. The only source so far |
| arc42 | A template with 12 sections for describing a software architecture |
| BDT | Bangladeshi taka, the currency of all amounts |
| C4 | A way to draw an architecture in four levels: context, container, component, code |
| Due amount | The order total minus the paid amount |
| Due / Unpaid | Payment status with nothing paid. `DUE` in the API |
| Full Pay | Payment status with the whole total paid. `PAID` in the API |
| Line | One product in an order, with its quantity and price |
| Line subtotal | Unit price times quantity |
| MADR | Markdown Architectural Decision Records, the ADR format used here |
| Order draft | What the admin has entered in the form but not saved yet |
| Order ID | The number shown to people, such as `#ORD-1001` |
| Paisa | One hundredth of a taka |
| Partial Pay | Payment status with part of the total paid. `PARTIAL` in the API |
| RTM | Requirements Traceability Matrix: requirement, design, code and test side by side |
| Settlement account | Where the payment goes: Cash, bKash, Nagad, Bank Transfer or POS Card. Also called payment method |
| SKU | Stock keeping unit: the unique code of a product |
