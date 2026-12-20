# 6. Runtime View

The three flows that matter most.

## Saving an order

The admin presses "Save order" and the form has no errors.

```mermaid
sequenceDiagram
    actor Admin
    participant Web as Web App
    participant API as API Server
    participant DB as Database
    Admin->>Web: Save order
    Web->>API: POST /api/orders
    API->>API: Validate the body
    API->>DB: BEGIN
    API->>DB: Check that the customer exists
    API->>DB: SELECT products FOR UPDATE, ordered by id
    DB-->>API: Price and stock, rows locked
    API->>API: Check stock, calculate total, apply payment rule
    API->>DB: Insert order and lines, deduct stock
    API->>DB: COMMIT
    API-->>Web: 201 with the saved order
    Web-->>Admin: Order ID, empty form, fresh stock
```

- Any error inside the transaction causes a rollback, so nothing is saved.
- Two lines with the same product are added together before the stock check.
- Source: `src/server/orders.ts`, `src/components/order-form/OrderForm.tsx`.

## Two orders for the last items

Two admins order the same product at the same moment, and there is stock for only one.

```mermaid
sequenceDiagram
    participant A as Web App of admin A
    participant B as Web App of admin B
    participant API as API Server
    participant DB as Database
    A->>API: POST /api/orders
    B->>API: POST /api/orders
    API->>DB: Order A locks the product row
    API->>DB: Order B asks for the same row and waits
    API->>DB: Order A deducts the stock and commits
    API-->>A: 201
    DB-->>API: Order B gets the row with the new stock
    API->>DB: Order B rolls back
    API-->>B: 409 INSUFFICIENT_STOCK with the shortage
    B->>API: GET /api/products
    API-->>B: Current stock
```

- The second form keeps its data and shows the new stock, so the admin can change the quantity.
- A request waits for a lock for at most 5 seconds (`src/server/db.ts`).

## Creating a customer from the order form

The admin has already filled in part of the order.

```mermaid
sequenceDiagram
    actor Admin
    participant Form as Order Form
    participant Dialog as Create Customer Dialog
    participant API as API Server
    Admin->>Form: + Create New Customer
    Form->>Dialog: Open
    Admin->>Dialog: Name, phone number, address
    Dialog->>API: POST /api/customers
    alt phone number is already used
        API-->>Dialog: 409 with a message for the phone field
        Dialog-->>Admin: Stays open and shows the message
    else saved
        API-->>Dialog: 201 with the customer
        Dialog->>Form: Select this customer
        Form-->>Admin: Products and payment are unchanged
    end
```

- The `customerSelected` action changes only the customer (`src/lib/order-draft.ts`).
- The UNIQUE constraint decides about duplicates, so two requests at once cannot both succeed.

**Evidence:** `src/server/orders.ts`, `src/server/customers.ts`, `src/components/order-form/`
