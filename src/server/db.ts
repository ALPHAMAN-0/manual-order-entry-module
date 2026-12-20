import { Pool, type PoolClient } from "pg";

// Next.js reloads modules in development. Keeping the pool on globalThis stops
// every reload from opening a new set of connections.
const globalForDb = globalThis as typeof globalThis & { orderModulePool?: Pool };

/** The shared connection pool. Created on first use, so a build needs no database. */
export function getPool(): Pool {
  if (!globalForDb.orderModulePool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is not set. Copy .env.example to .env first.");
    }
    const pool = new Pool({
      connectionString,
      max: 10,
      connectionTimeoutMillis: 5_000,
      // Checked by the client. Server-side limits are set per transaction below, because
      // connection poolers ignore or refuse them here. Neon ignores them without an error.
      query_timeout: 20_000,
    });
    // Without a listener, an idle connection that drops would stop the process.
    pool.on("error", (error) => console.error("Idle database connection failed:", error));
    globalForDb.orderModulePool = pool;
  }
  return globalForDb.orderModulePool;
}

// A stuck transaction must not block every later order for the same product.
// SET LOCAL ends with the transaction, so it is safe behind a connection pooler.
const BEGIN = "BEGIN; SET LOCAL lock_timeout = '5s'; SET LOCAL statement_timeout = '15s'";

/** Runs the callback in one transaction: commits when it returns, rolls back when it throws. */
export async function withTransaction<T>(run: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  let brokenConnection: Error | undefined;
  try {
    await client.query(BEGIN);
    const result = await run(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      // The connection is unusable: drop it instead of putting it back in the pool.
      brokenConnection = rollbackError instanceof Error ? rollbackError : new Error("ROLLBACK failed");
    }
    throw error;
  } finally {
    client.release(brokenConnection);
  }
}
