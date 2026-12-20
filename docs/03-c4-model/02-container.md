# C4 Level 2: Container, Order Desk

The parts of Order Desk that run or store data. For developers.

```mermaid
flowchart TB
    admin(["<b>Admin</b><br/>[Person]"])
    subgraph boundary ["Order Desk [Software System]"]
        web["<b>Web App</b><br/>[Container: React 19 in the browser]<br/>Order form and order list"]
        api["<b>API Server</b><br/>[Container: Next.js 16 on Node.js]<br/>REST API, stock and payment rules"]
        scripts["<b>Database Scripts</b><br/>[Container: TypeScript run by tsx]<br/>Migrate, seed and reset"]
        db[("<b>Database</b><br/>[Container: PostgreSQL 17]<br/>Customers, products, orders")]
    end
    admin -->|"Uses<br/>[HTTP]"| web
    web -->|"Calls<br/>[JSON over HTTP]"| api
    api -->|"Reads and writes<br/>[SQL via pg]"| db
    scripts -->|"Creates the schema and sample data<br/>[SQL via pg]"| db
    classDef c4person fill:#08427b,stroke:#052e56,color:#ffffff
    classDef c4system fill:#1168bd,stroke:#0b4884,color:#ffffff
    classDef c4container fill:#438dd5,stroke:#2e6295,color:#ffffff
    classDef c4component fill:#85bbf0,stroke:#5d82a8,color:#000000
    classDef c4external fill:#999999,stroke:#6b6b6b,color:#ffffff
    class admin c4person
    class web,api,scripts,db c4container
    style boundary fill:none,stroke:#444444,stroke-dasharray:5 5
```

## Elements

| Element | Type | Technology | Responsibility |
|---------|------|------------|----------------|
| Web App | Container | Next.js pages, React 19, Tailwind CSS | Order form, customer dialog, order list |
| API Server | Container | Next.js Route Handlers on Node.js | Validation, prices, stock, payment rules, saving orders |
| Database Scripts | Container | TypeScript run by tsx | Migrations, sample data, reset |
| Database | Container | PostgreSQL 17 | Stores all data and enforces the constraints |

## Relationships

| From | To | Description | Protocol / technology |
|------|----|-------------|-----------------------|
| Admin | Web App | Uses the pages | HTTP |
| Web App | API Server | Loads and saves data | JSON over HTTP |
| API Server | Database | Reads and writes data | SQL via `pg` |
| Database Scripts | Database | Creates the schema and sample data | SQL via `pg` |

One Next.js process serves both the Web App files and the API Server
([ADR-0002](../04-adr/0002-use-nextjs-route-handlers-for-the-api.md)).

**Evidence:** `package.json`, `docker-compose.yml`, `src/app/`, `scripts/`
