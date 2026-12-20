# 7. Deployment View

Where Order Desk runs and how to start it.

## Infrastructure

The repository defines a local setup only: a Node.js process for the application and a Docker
Compose service for PostgreSQL. See the
[C4 deployment diagram](../03-c4-model/05-deployment.md). Production hosting is not defined.

## Environments

| Environment | How it is used |
|-------------|----------------|
| Local | `npm run dev`, with the database named in `DATABASE_URL` |
| Unit and API tests | The same server, with a separate database whose name ends in `_test` |
| Browser tests | A production build on port 3100, with a separate database whose name ends in `_e2e` |

The test databases are created automatically. Resetting them never touches the local data.

## Build and run

| Command | Purpose |
|---------|---------|
| `npm run db:up` | Start PostgreSQL and wait until it is ready |
| `npm run db:migrate` | Apply the migrations that have not run yet |
| `npm run db:seed` | Add the sample products and customers |
| `npm run db:reset` | Delete all data and add the sample data again. Blocked when `NODE_ENV` is `production` |
| `npm run dev` | Start the application for development |
| `npm run build`, `npm run start` | Build and run the production version |
| `npm test`, `npm run test:e2e` | Run the tests |

## Configuration

| Environment variable | Purpose | Required |
|----------------------|---------|----------|
| `DATABASE_URL` | Connection string for the application, scripts and tests | Yes |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Set up the Docker Compose database | Only with Docker Compose |
| `POSTGRES_PORT` | Port of the Docker Compose database on this machine | No |

**Evidence:** `docker-compose.yml`, `package.json`, `.env.example`, `playwright.config.ts`, `vitest.config.ts`
