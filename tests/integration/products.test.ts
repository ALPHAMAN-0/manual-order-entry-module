import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/products/route";
import { getPool } from "@/server/db";
import { resetDatabaseBeforeEach } from "./helpers";

resetDatabaseBeforeEach();
afterEach(() => vi.restoreAllMocks());

describe("GET /api/products", () => {
  it("lists products with numeric price and current stock", async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    const { data } = await response.json();
    expect(data).toHaveLength(5);
    expect(data).toContainEqual({
      id: expect.any(Number),
      sku: "ACC-HUB-004",
      title: "USB-C Hub 7-in-1",
      unitPrice: 2250.5,
      stock: 25,
    });
  });

  it("returns 500 without leaking details when the database fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.spyOn(getPool(), "query").mockImplementation(() => {
      throw new Error("password authentication failed for user orders");
    });
    const response = await GET();
    expect(response.status).toBe(500);
    const body = await response.json();
    expect(body.error.code).toBe("INTERNAL_ERROR");
    expect(JSON.stringify(body)).not.toContain("password");
  });
});
