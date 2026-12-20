import { afterAll, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { resetData, withClient } from "../../scripts/lib/database";
import { getPool } from "@/server/db";

function testDatabaseUrl(): string {
  const url = process.env.DATABASE_URL ?? "";
  if (!new URL(url).pathname.endsWith("_test")) {
    throw new Error("Integration tests delete data and only run on a database ending in _test.");
  }
  return url;
}

/** Every test starts from the same seeded database. */
export function resetDatabaseBeforeEach(): void {
  beforeEach(() => withClient(testDatabaseUrl(), resetData));
  afterAll(() => getPool().end());
}

export function get(path: string): NextRequest {
  return new NextRequest(`http://localhost${path}`);
}

export function post(path: string, body: unknown): NextRequest {
  return new NextRequest(`http://localhost${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

export async function query<T extends object>(sql: string, values: unknown[] = []): Promise<T[]> {
  const result = await getPool().query<T>(sql, values);
  return result.rows;
}

export async function stockOf(sku: string): Promise<number> {
  const [row] = await query<{ stock: number }>("SELECT stock FROM products WHERE sku = $1", [sku]);
  if (!row) throw new Error(`No product with SKU ${sku}`);
  return row.stock;
}
