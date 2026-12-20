import { describe, expect, it } from "vitest";
import { withClient } from "../../scripts/lib/database";
import { seedDemo } from "../../scripts/lib/demo";
import { POST } from "@/app/api/orders/route";
import { post, query, resetDatabaseBeforeEach, stockOf } from "./helpers";

resetDatabaseBeforeEach();

const runDemoSeed = () => withClient(process.env.DATABASE_URL ?? "", seedDemo);

describe("demo data", () => {
  it("adds products, customers and more than one page of orders", async () => {
    const added = await runDemoSeed();
    expect(added.products).toBeGreaterThan(0);
    expect(added.customers).toBeGreaterThan(0);
    expect(added.orders).toBeGreaterThan(20);

    const used = await query<{ status: string; method: string }>(
      "SELECT DISTINCT payment_status AS status, payment_method AS method FROM orders",
    );
    expect(new Set(used.map((row) => row.status)).size).toBe(3);
    expect(new Set(used.map((row) => row.method)).size).toBe(5);
  });

  it("adds nothing when it runs again", async () => {
    await runDemoSeed();
    const before = await query("SELECT id, stock FROM products ORDER BY id");
    expect(await runDemoSeed()).toEqual({ products: 0, customers: 0, orders: 0 });
    expect(await query("SELECT id, stock FROM products ORDER BY id")).toEqual(before);
  });

  it("leaves existing orders, customers and stock alone", async () => {
    const body = {
      customerId: 1,
      items: [{ productId: 1, quantity: 2 }],
      paymentStatus: "PAID",
      paymentMethod: "CASH",
    };
    expect((await POST(post("/api/orders", body))).status).toBe(201);
    const before = await query("SELECT * FROM orders WHERE order_code = 'ORD-1001'");
    await runDemoSeed();
    expect(await query("SELECT * FROM orders WHERE order_code = 'ORD-1001'")).toEqual(before);
    expect(await stockOf("ACC-MOU-001")).toBe(8);
  });

  it("dates the orders in the same sequence as their IDs, and never in the future", async () => {
    const body = {
      customerId: 1,
      items: [{ productId: 1, quantity: 1 }],
      paymentStatus: "PAID",
      paymentMethod: "CASH",
    };
    await POST(post("/api/orders", body));
    await runDemoSeed();
    const byId = await query("SELECT id FROM orders ORDER BY id");
    expect(await query("SELECT id FROM orders ORDER BY created_at, id")).toEqual(byId);
    expect(await query("SELECT id FROM orders WHERE created_at > now()")).toEqual([]);
  });

  it("stores totals that match the order lines", async () => {
    await runDemoSeed();
    const wrong = await query(
      `SELECT o.id FROM orders o JOIN order_items i ON i.order_id = o.id
        GROUP BY o.id HAVING o.total_amount <> sum(i.line_subtotal)`,
    );
    expect(wrong).toEqual([]);
  });
});
