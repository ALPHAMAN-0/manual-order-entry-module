# C4 Level 3: Component, Web App and API Server

The main parts inside the two containers that hold the application code.

No component diagram for the Database: its tables are in [Level 4](04-code.md). No component
diagram for the Database Scripts: they are three short files that share `scripts/lib/`.

## API Server

```mermaid
flowchart TB
    web["<b>Web App</b><br/>[Container: React 19]"]
    subgraph apiBoundary ["API Server [Container]"]
        routes["<b>Route Handlers</b><br/>[Component: Next.js]<br/>One file per endpoint"]
        http["<b>HTTP Helpers</b><br/>[Component: TypeScript]<br/>Parse requests, map errors to status codes"]
        customers["<b>Customer Service</b><br/>[Component: TypeScript]<br/>Search and create customers"]
        products["<b>Product Service</b><br/>[Component: TypeScript]<br/>List products with stock"]
        orders["<b>Order Service</b><br/>[Component: TypeScript]<br/>Price, check and save orders"]
        rules["<b>Shared Rules</b><br/>[Component: TypeScript, zod]<br/>Schemas, money, payment, phone"]
        access["<b>Database Access</b><br/>[Component: pg Pool]<br/>Connections and transactions"]
    end
    db[("<b>Database</b><br/>[Container: PostgreSQL 17]")]
    web -->|"Calls<br/>[JSON over HTTP]"| routes
    routes -->|"Validate and respond with"| http
    routes -->|"Validate against"| rules
    routes -->|"Delegate to"| customers
    routes -->|"Delegate to"| products
    routes -->|"Delegate to"| orders
    orders -->|"Applies"| rules
    customers -->|"Queries through"| access
    products -->|"Queries through"| access
    orders -->|"Runs transactions through"| access
    access -->|"Reads and writes<br/>[SQL]"| db
    classDef c4person fill:#08427b,stroke:#052e56,color:#ffffff
    classDef c4system fill:#1168bd,stroke:#0b4884,color:#ffffff
    classDef c4container fill:#438dd5,stroke:#2e6295,color:#ffffff
    classDef c4component fill:#85bbf0,stroke:#5d82a8,color:#000000
    classDef c4external fill:#999999,stroke:#6b6b6b,color:#ffffff
    class web,db c4container
    class routes,http,customers,products,orders,rules,access c4component
    style apiBoundary fill:none,stroke:#444444,stroke-dasharray:5 5
```

### Elements

| Element | Type | Source path | Responsibility |
|---------|------|-------------|----------------|
| Route Handlers | Component | `src/app/api/` | One file per resource: customers, products, orders |
| HTTP Helpers | Component | `src/server/http.ts`, `src/server/errors.ts` | Request parsing, JSON responses, error mapping |
| Customer Service | Component | `src/server/customers.ts` | Search and create customers |
| Product Service | Component | `src/server/products.ts` | List products with price and stock |
| Order Service | Component | `src/server/orders.ts` | Create orders in a transaction, list orders |
| Shared Rules | Component | `src/lib/` | Schemas, money, payment, phone and search rules |
| Database Access | Component | `src/server/db.ts` | Connection pool and `withTransaction` |

### Relationships

| From | To | Description | Protocol / technology |
|------|----|-------------|-----------------------|
| Route Handlers | HTTP Helpers, Shared Rules | Parse and validate the request | Function call |
| Route Handlers | The three services | Run the operation | Function call |
| Order Service | Shared Rules | Calculate totals and the settlement | Function call |
| Services | Database Access | Run queries and transactions | Function call |
| Database Access | Database | Reads and writes data | SQL |

## Web App

```mermaid
flowchart TB
    admin(["<b>Admin</b><br/>[Person]"])
    subgraph webBoundary ["Web App [Container]"]
        form["<b>Order Form</b><br/>[Component: React]<br/>Customer, products, payment, totals"]
        picker["<b>Customer Picker</b><br/>[Component: React]<br/>Search box with suggestions"]
        dialog["<b>Create Customer Dialog</b><br/>[Component: React]<br/>Own form and own state"]
        list["<b>Order List</b><br/>[Component: React]<br/>Search, filter, pages, table"]
        draft["<b>Order Draft</b><br/>[Component: TypeScript]<br/>Form state, totals and checks"]
        client["<b>API Client</b><br/>[Component: fetch]<br/>Requests, loading and error state"]
    end
    api["<b>API Server</b><br/>[Container: Next.js 16]"]
    admin -->|"Enters orders in"| form
    admin -->|"Looks up orders in"| list
    form -->|"Shows"| picker
    form -->|"Opens"| dialog
    form -->|"Keeps its state in"| draft
    form -->|"Loads and saves through"| client
    picker -->|"Searches through"| client
    dialog -->|"Saves through"| client
    list -->|"Loads through"| client
    client -->|"Calls<br/>[JSON over HTTP]"| api
    classDef c4person fill:#08427b,stroke:#052e56,color:#ffffff
    classDef c4system fill:#1168bd,stroke:#0b4884,color:#ffffff
    classDef c4container fill:#438dd5,stroke:#2e6295,color:#ffffff
    classDef c4component fill:#85bbf0,stroke:#5d82a8,color:#000000
    classDef c4external fill:#999999,stroke:#6b6b6b,color:#ffffff
    class admin c4person
    class api c4container
    class form,picker,dialog,list,draft,client c4component
    style webBoundary fill:none,stroke:#444444,stroke-dasharray:5 5
```

### Elements

| Element | Type | Source path | Responsibility |
|---------|------|-------------|----------------|
| Order Form | Component | `src/components/order-form/OrderForm.tsx` | Puts the steps together and saves the order |
| Customer Picker | Component | `src/components/order-form/CustomerPicker.tsx` | Finds an existing customer |
| Create Customer Dialog | Component | `src/components/order-form/CreateCustomerDialog.tsx` | Creates a customer without touching the order |
| Order List | Component | `src/components/order-list/` | Shows, searches and filters saved orders |
| Order Draft | Component | `src/lib/order-draft.ts` | Pure functions for form state, totals and errors |
| API Client | Component | `src/client/` | Typed requests, cancelling, reload |

### Relationships

| From | To | Description | Protocol / technology |
|------|----|-------------|-----------------------|
| Order Form | Customer Picker, Create Customer Dialog | Passes the chosen customer up through a callback | React props |
| Order Form | Order Draft | Changes state with actions, reads totals and errors | Function call |
| All components that load data | API Client | Send requests | Function call |
| API Client | API Server | Loads and saves data | JSON over HTTP |

**Evidence:** `src/components/`, `src/client/`, `src/server/`, `src/lib/`
