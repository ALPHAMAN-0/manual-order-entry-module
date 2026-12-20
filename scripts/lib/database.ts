import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { Client } from "pg";

const MIGRATIONS_DIR = path.join(process.cwd(), "db", "migrations");
// Any fixed number works: it stops two migration runs from overlapping.
const MIGRATION_LOCK_ID = 72_001;

export async function withClient<T>(
  connectionString: string,
  run: (client: Client) => Promise<T>,
): Promise<T> {
  const client = new Client({ connectionString });
  await client.connect();
  try {
    return await run(client);
  } finally {
    await client.end();
  }
}

/** Applies every migration that has not run yet, each in its own transaction. */
export async function migrate(client: Client): Promise<string[]> {
  await client.query("SELECT pg_advisory_lock($1)", [MIGRATION_LOCK_ID]);
  try {
    await client.query(
      `CREATE TABLE IF NOT EXISTS schema_migrations (
         name       TEXT PRIMARY KEY,
         applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
       )`,
    );
    const { rows } = await client.query<{ name: string }>("SELECT name FROM schema_migrations");
    const applied = new Set(rows.map((row) => row.name));
    const files = (await readdir(MIGRATIONS_DIR)).filter((file) => file.endsWith(".sql")).sort();
    const pending = files.filter((file) => !applied.has(file));

    for (const file of pending) {
      const sql = await readFile(path.join(MIGRATIONS_DIR, file), "utf8");
      await client.query("BEGIN");
      try {
        await client.query(sql);
        await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [file]);
        await client.query("COMMIT");
      } catch (error) {
        // Report the migration error, even if the connection is gone and ROLLBACK fails too.
        await client.query("ROLLBACK").catch(() => undefined);
        throw error;
      }
    }
    return pending;
  } finally {
    await client.query("SELECT pg_advisory_unlock($1)", [MIGRATION_LOCK_ID]);
  }
}

const SAMPLE_PRODUCTS = [
  { sku: "ACC-MOU-001", title: "Wireless Mouse", unitPrice: "850.00", stock: 10 },
  { sku: "ACC-KEY-002", title: "Mechanical Keyboard", unitPrice: "4500.00", stock: 5 },
  { sku: "DSP-MON-003", title: "27-inch IPS Monitor", unitPrice: "28500.00", stock: 2 },
  { sku: "ACC-HUB-004", title: "USB-C Hub 7-in-1", unitPrice: "2250.50", stock: 25 },
  { sku: "ACC-STD-005", title: "Aluminium Laptop Stand", unitPrice: "1800.00", stock: 0 },
] as const;

const SAMPLE_CUSTOMERS = [
  { name: "Rahim Uddin", phone: "01711000001", address: "House 12, Road 5, Dhanmondi, Dhaka" },
  { name: "Nusrat Jahan", phone: "01811000002", address: "Flat 4B, Agrabad C/A, Chattogram" },
] as const;

/** Adds the sample rows. Rows that already exist are left alone, so stock is not reset. */
export async function seed(client: Client): Promise<{ products: number; customers: number }> {
  let products = 0;
  let customers = 0;
  for (const product of SAMPLE_PRODUCTS) {
    const result = await client.query(
      `INSERT INTO products (sku, title, unit_price, stock) VALUES ($1, $2, $3, $4)
       ON CONFLICT (sku) DO NOTHING`,
      [product.sku, product.title, product.unitPrice, product.stock],
    );
    products += result.rowCount ?? 0;
  }
  for (const customer of SAMPLE_CUSTOMERS) {
    const result = await client.query(
      `INSERT INTO customers (name, phone, address) VALUES ($1, $2, $3)
       ON CONFLICT (phone) DO NOTHING`,
      [customer.name, customer.phone, customer.address],
    );
    customers += result.rowCount ?? 0;
  }
  return { products, customers };
}

/** Empties every table and puts the sample rows back. Only used on throwaway data. */
export async function resetData(client: Client): Promise<void> {
  await client.query(
    "TRUNCATE order_items, orders, customers, products RESTART IDENTITY CASCADE",
  );
  await client.query("ALTER SEQUENCE order_code_seq RESTART");
  await seed(client);
}

/** Creates the database named in the URL when the server does not have it yet. */
export async function ensureDatabase(connectionString: string): Promise<void> {
  const url = new URL(connectionString);
  const name = decodeURIComponent(url.pathname.slice(1));
  url.pathname = "/postgres";
  await withClient(url.toString(), async (client) => {
    const { rowCount } = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [name]);
    if (!rowCount) await client.query(`CREATE DATABASE ${client.escapeIdentifier(name)}`);
  });
}
