# C4 Level 4: Code, database entities

The tables behind the API, as created by the first migration.

```mermaid
classDiagram
    class Customer {
        +int id
        +text name
        +text phone
        +text address
    }
    class Product {
        +int id
        +text sku
        +text title
        +numeric unit_price
        +int stock
    }
    class Order {
        +int id
        +text order_code
        +order_source source
        +payment_status payment_status
        +payment_method payment_method
        +numeric total_amount
        +numeric paid_amount
        +numeric due_amount
        +timestamptz created_at
    }
    class OrderItem {
        +int line_no
        +text product_sku
        +text product_title
        +numeric unit_price
        +int quantity
        +numeric line_subtotal
    }
    Customer "1" --> "*" Order : places
    Order "1" *-- "1..*" OrderItem : contains
    Product "1" --> "*" OrderItem : is ordered in
```

## Elements

| Element | Table | Rules the database enforces |
|---------|-------|-----------------------------|
| Customer | `customers` | Phone is unique. Name and address are not blank. |
| Product | `products` | SKU is unique. Price is above 0. Stock is never below 0. |
| Order | `orders` | Order ID is unique. Paid plus due equals the total. Amounts match the payment status. |
| OrderItem | `order_items` | Quantity is above 0. Subtotal equals price times quantity. One line per product. |

## Relationships

| From | To | Description |
|------|----|-------------|
| Order | Customer | Every order belongs to one customer |
| OrderItem | Order | Deleted together with the order |
| OrderItem | Product | Keeps a copy of the SKU, title and price at the time of the order |

The database does not enforce "at least one line per order". The API does.

**Evidence:** `db/migrations/0001_create_order_module.sql`
