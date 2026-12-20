import { Pool, type PoolClient } from "pg";
import { withVerifiedTls } from "@/lib/database-url";

const globalForDb = globalThis as typeof globalThis & { orderModulePool?: Pool };

export function getPool(): Pool {
  if (!globalForDb.orderModulePool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is not set. Copy .env.example to .env first.");
    }
    const pool = new Pool({
      connectionString: withVerifiedTls(connectionString),
      max: 10,
      connectionTimeoutMillis: 5_000,
      query_timeout: 20_000,
    });
    pool.on("error", (error) => console.error("Idle database connection failed:", error));
    globalForDb.orderModulePool = pool;
  }
  return globalForDb.orderModulePool;
}

const BEGIN = "BEGIN; SET LOCAL lock_timeout = '5s'; SET LOCAL statement_timeout = '15s'";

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
      brokenConnection = rollbackError instanceof Error ? rollbackError : new Error("ROLLBACK failed");
    }
    throw error;
  } finally {
    client.release(brokenConnection);
  }
}
