# C4 Deployment: Order Desk

Where the containers run: first the live demo, then a developer machine.

## Live demo

```mermaid
flowchart TB
    subgraph visitor ["Admin's device [Deployment node: web browser]"]
        webL["<b>Web App</b><br/>[Container: React 19]"]
    end
    subgraph vercel ["Vercel [Deployment node: functions in Singapore]"]
        apiV["<b>API Server</b><br/>[Container: Next.js 16]"]
    end
    subgraph render ["Render [Deployment node: free web service in Singapore]"]
        apiR["<b>API Server</b><br/>[Container: Next.js 16]"]
    end
    subgraph neon ["Neon [Deployment node: managed PostgreSQL in Singapore]"]
        pooler["<b>Connection pooler</b><br/>[Infrastructure node: PgBouncer]"]
        dbN[("<b>Database</b><br/>[Container: PostgreSQL]")]
    end
    webL -->|"Calls, on one address<br/>[JSON over HTTPS]"| apiV
    webL -->|"Calls, on the other address<br/>[JSON over HTTPS]"| apiR
    apiV -->|"Connects with DATABASE_URL<br/>[TLS]"| pooler
    apiR -->|"Connects with DATABASE_URL<br/>[TLS]"| pooler
    pooler -->|"Shares connections to"| dbN
    classDef c4person fill:#08427b,stroke:#052e56,color:#ffffff
    classDef c4system fill:#1168bd,stroke:#0b4884,color:#ffffff
    classDef c4container fill:#438dd5,stroke:#2e6295,color:#ffffff
    classDef c4component fill:#85bbf0,stroke:#5d82a8,color:#000000
    classDef c4external fill:#999999,stroke:#6b6b6b,color:#ffffff
    class webL,apiV,apiR,dbN c4container
    class pooler c4external
    style visitor fill:none,stroke:#444444
    style vercel fill:none,stroke:#444444
    style render fill:none,stroke:#444444
    style neon fill:none,stroke:#444444
```

Both hosts run the same code and the same database, so stock is correct across them
([ADR-0008](../04-adr/0008-host-on-vercel-and-render-with-one-neon-database.md)).

## Developer machine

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
| Vercel | Deployment node | CDN and functions, region `sin1` | Serves the pages and the API Server |
| Render | Deployment node | One free Node.js web service | Serves the pages and the API Server |
| Neon | Deployment node | Managed PostgreSQL 18, region `ap-southeast-1` | Runs the Database for both hosts |
| Connection pooler | Infrastructure node | PgBouncer, run by Neon | Lets many short connections share a few database sessions |
| Web browser | Deployment node | Any modern browser | Runs the Web App |
| Node.js process | Deployment node | `next dev` or `next start` | Serves the pages and the API Server |
| Docker Compose service `db` | Deployment node | `postgres:17-alpine` | Runs the Database, reachable only from this machine |
| Docker Compose service `app` | Deployment node | `node:24-alpine` | Optional. Serves the pages and the API Server instead of the Node.js process |

## Relationships

| From | To | Description | Protocol / technology |
|------|----|-------------|-----------------------|
| Web App | API Server | Loads and saves data | JSON over HTTP |
| API Server | Database | Connects with `DATABASE_URL` | TCP |

**Evidence:** `vercel.json`, `src/server/db.ts`, `Dockerfile`, `docker-compose.yml`, `package.json`, `.env.example`
