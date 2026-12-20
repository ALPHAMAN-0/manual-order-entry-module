# C4 Level 1: System Context, Order Desk

Who uses Order Desk and what it talks to. For everyone.

```mermaid
flowchart TB
    admin(["<b>Admin</b><br/>[Person]<br/>Enters orders and checks saved orders"])
    desk["<b>Order Desk</b><br/>[Software System]<br/>Takes manual orders, checks stock<br/>and records payments"]
    admin -->|"Creates and looks up orders using<br/>[HTTP]"| desk
    classDef c4person fill:#08427b,stroke:#052e56,color:#ffffff
    classDef c4system fill:#1168bd,stroke:#0b4884,color:#ffffff
    classDef c4container fill:#438dd5,stroke:#2e6295,color:#ffffff
    classDef c4component fill:#85bbf0,stroke:#5d82a8,color:#000000
    classDef c4external fill:#999999,stroke:#6b6b6b,color:#ffffff
    class admin c4person
    class desk c4system
```

## Elements

| Element | Type | Technology | Responsibility |
|---------|------|------------|----------------|
| Admin | Person | Web browser | Enters orders for customers and checks saved orders |
| Order Desk | Software system | Next.js and PostgreSQL | Customers, stock, orders and payment records |

## Relationships

| From | To | Description | Protocol / technology |
|------|----|-------------|-----------------------|
| Admin | Order Desk | Creates and looks up orders | HTTP |

There are no external systems. bKash, Nagad and the other payment methods are labels saved with an
order. Order Desk does not connect to them.

**Evidence:** `src/app/`, `src/lib/types.ts`
