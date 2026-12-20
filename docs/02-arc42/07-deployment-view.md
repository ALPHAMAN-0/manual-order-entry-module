# 7. Deployment View

Where Order Desk runs and how to start it.

## Infrastructure

The live demo runs on two hosts, Vercel and Render, which share one Neon database. All three are in
Singapore. Locally, it is a Node.js process with PostgreSQL in Docker Compose. See the
[C4 deployment diagrams](../03-c4-model/05-deployment.md) and
[ADR-0008](../04-adr/0008-host-on-vercel-and-render-with-one-neon-database.md).

## Environments

| Environment | How it is used |
|-------------|----------------|
| Live demo on Vercel | <https://manual-order-entry-module.vercel.app>. Pages from the CDN, API as functions in `sin1` |
| Live demo on Render | <https://manual-order-entry-module.onrender.com>. One free Node.js service, which sleeps after 15 minutes without visitors |
| Docker | `docker compose up -d --build`. The app and its own PostgreSQL in containers, on <http://localhost:3000> |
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
| `npm run db:seed:demo` | Add demo products, customers and 32 orders. Safe to repeat |
| `npm run docker:up` | Build and start everything in Docker |
| `npm run db:reset` | Delete all data and add the sample data again. Refuses any database that is not on this computer |
| `npm run dev` | Start the application for development |
| `npm run build`, `npm run start` | Build and run the production version |
| `npm test`, `npm run test:e2e` | Run the tests |

## Docker

`docker-compose.yml` has three services, started in this order:

1. `db` runs PostgreSQL and waits until it accepts connections.
2. `setup` applies the migrations, adds the sample and demo data, and stops. Every step is safe to
   repeat, so it runs again on each start.
3. `app` starts when `setup` has succeeded. It serves the standalone output of Next.js as a user
   without root rights, and its health check calls `/orders`.

`npm run db:up` starts only `db`, for development with `npm run dev`. The image is built in the
`Dockerfile`, which sets `BUILD_STANDALONE`. Vercel and Render do not set it and build as before.
`.dockerignore` keeps `.env` files out of the image.

## Demo data

`npm run db:seed:demo` saves its orders with the same code as the API, so prices, payment rules and
stock are correct. It only adds rows. The new orders are dated after the latest existing order, or
over the last 30 days in an empty database, so order IDs and dates stay in the same sequence.

## Deploying

1. If there is a new migration, apply it first: `npm run db:migrate` with `DATABASE_URL_UNPOOLED`
   set to the direct Neon URL. Deploys do not run migrations.
2. Vercel builds with its Next.js preset. `vercel.json` sets the region.
3. Render builds with `npm ci --include=dev && npm run build` and starts with `npm start`. Its
   health check calls `/orders`, a static page, so it does not keep the database awake.

## Configuration

| Environment variable | Purpose | Required |
|----------------------|---------|----------|
| `DATABASE_URL` | Connection string for the application, scripts and tests | Yes |
| `DATABASE_URL_UNPOOLED` | Direct connection for migrations and seed, when `DATABASE_URL` goes through a pooler | On Neon |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Set up the Docker Compose database | Only with Docker Compose |
| `POSTGRES_PORT` | Port of the Docker Compose database on this machine | No |
| `APP_PORT` | Port of the Docker Compose app on this machine | No |
| `BUILD_STANDALONE` | Makes `next build` write the standalone output. Set in the `Dockerfile` | No |

**Evidence:** `vercel.json`, `scripts/lib/env.ts`, `Dockerfile`, `docker-compose.yml`, `scripts/lib/demo.ts`, `package.json`, `.env.example`, `playwright.config.ts`, `vitest.config.ts`
