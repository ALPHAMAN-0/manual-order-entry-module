# C4 Deployment: Order Desk on a developer machine

The repository shows how to run Order Desk locally. Production hosting is not defined.

```mermaid
flowchart TB
    subgraph machine ["Developer machine [Deployment node]"]
        subgraph browser ["Web browser [Deployment node]"]
            webI["<b>Web App</b><br/>[Container: React 19]"]
        end
        subgraph node ["Node.js 22 or newer [Deployment node: next start or next dev]"]
            apiI["<b>API Server</b><br/>[Container: Next.js 16]"]
        end
        subgraph docker ["Docker Compose [Deployment node: service db]"]
            dbI[("<b>Database</b><br/>[Container: PostgreSQL 17]")]
        end
    end
    webI -->|"Calls<br/>[JSON over HTTP]"| apiI
    apiI -->|"Connects with DATABASE_URL<br/>[TCP]"| dbI
    classDef c4person fill:#08427b,stroke:#052e56,color:#ffffff
    classDef c4system fill:#1168bd,stroke:#0b4884,color:#ffffff
    classDef c4container fill:#438dd5,stroke:#2e6295,color:#ffffff
    classDef c4component fill:#85bbf0,stroke:#5d82a8,color:#000000
    classDef c4external fill:#999999,stroke:#6b6b6b,color:#ffffff
    class webI,apiI,dbI c4container
    style machine fill:none,stroke:#444444
    style browser fill:none,stroke:#444444
    style node fill:none,stroke:#444444
    style docker fill:none,stroke:#444444
```

## Elements

| Element | Type | Technology | Responsibility |
|---------|------|------------|----------------|
| Web browser | Deployment node | Any modern browser | Runs the Web App |
| Node.js process | Deployment node | `next dev` or `next start` | Serves the pages and the API Server |
| Docker Compose service `db` | Deployment node | `postgres:17-alpine` | Runs the Database, reachable only from this machine |

## Relationships

| From | To | Description | Protocol / technology |
|------|----|-------------|-----------------------|
| Web App | API Server | Loads and saves data | JSON over HTTP |
| API Server | Database | Connects with `DATABASE_URL` | TCP |

**Evidence:** `docker-compose.yml`, `package.json`, `.env.example`
