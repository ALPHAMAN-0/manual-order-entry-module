import { describe, expect, it } from "vitest";
import { GET, POST } from "@/app/api/orders/route";
import { get, post, query, stockOf, resetDatabaseBeforeEach } from "./helpers";

resetDatabaseBeforeEach();

// Ids are predictable because every test starts from a freshly seeded database.
const MOUSE = 1; // 850.00, 10 in stock
const KEYBOARD = 2; // 4500.00, 5 in stock
const MONITOR = 3; // 28500.00, 2 in stock
const HUB = 4; // 2250.50, 25 in stock
const RAHIM = 1;
const NUSRAT = 2;

const baseOrder = {
  customerId: RAHIM,
  items: [{ productId: MOUSE, quantity: 2 }],
  paymentStatus: "PAID",
  paymentMethod: "CASH",
};

const createOrder = (overrides: Record<string, unknown> = {}) =>
  POST(post("/api/orders", { ...baseOrder, ...overrides }));

async function countOrders(): Promise<number> {
  const [row] = await query<{ count: number }>("SELECT count(*)::int AS count FROM orders");
  return row?.count ?? -1;
}

describe("POST /api/orders", () => {
  it("saves the order and its lines, and deducts the stock", async () => {
    const response = await createOrder({
      items: [
        { productId: HUB, quantity: 3 },
        { productId: MOUSE, quantity: 2 },
      ],
      paymentMethod: "BKASH",
    });
    expect(response.status).toBe(201);
    expect((await response.json()).data).toMatchObject({
      orderCode: "#ORD-1001",
      source: "ADMIN_MANUAL",
      customer: { id: RAHIM, name: "Rahim Uddin", phone: "01711000001" },
      primaryItem: "USB-C Hub 7-in-1",
      lineCount: 2,
      totalQuantity: 5,
      totalAmount: 8451.5,
      paidAmount: 8451.5,
      dueAmount: 0,
      paymentStatus: "PAID",
      paymentMethod: "BKASH",
    });
    expect(await stockOf("ACC-HUB-004")).toBe(22);
    expect(await stockOf("ACC-MOU-001")).toBe(8);

    const lines = await query(
      "SELECT line_no, product_sku, unit_price, quantity, line_subtotal FROM order_items ORDER BY line_no",
    );
    expect(lines).toEqual([
      { line_no: 1, product_sku: "ACC-HUB-004", unit_price: "2250.50", quantity: 3, line_subtotal: "6751.50" },
      { line_no: 2, product_sku: "ACC-MOU-001", unit_price: "850.00", quantity: 2, line_subtotal: "1700.00" },
    ]);
  });

  it("gives each order the next order ID", async () => {
    const first = await (await createOrder()).json();
    const second = await (await createOrder()).json();
    expect([first.data.orderCode, second.data.orderCode]).toEqual(["#ORD-1001", "#ORD-1002"]);
  });

  it("ignores prices sent by the client", async () => {
    const response = await createOrder({ items: [{ productId: MOUSE, quantity: 1, unitPrice: 1 }] });
    expect((await response.json()).data.totalAmount).toBe(850);
  });

  it("stores partial and unpaid orders with the right due amount", async () => {
    const partial = await createOrder({ paymentStatus: "PARTIAL", paidAmount: 700.5 });
    expect((await partial.json()).data).toMatchObject({ paidAmount: 700.5, dueAmount: 999.5 });
    const due = await createOrder({ paymentStatus: "DUE" });
    expect((await due.json()).data).toMatchObject({ paidAmount: 0, dueAmount: 1700 });
  });

  it.each([
    ["partial with no amount", { paymentStatus: "PARTIAL" }],
    ["partial with zero", { paymentStatus: "PARTIAL", paidAmount: 0 }],
    ["partial equal to the total", { paymentStatus: "PARTIAL", paidAmount: 1700 }],
    ["partial above the total", { paymentStatus: "PARTIAL", paidAmount: 2000 }],
    ["full pay with a different amount", { paymentStatus: "PAID", paidAmount: 100 }],
    ["unpaid with an amount", { paymentStatus: "DUE", paidAmount: 100 }],
  ])("returns 400 for %s and changes nothing", async (_label, overrides) => {
    const response = await createOrder(overrides);
    expect(response.status).toBe(400);
    expect((await response.json()).error.code).toBe("INVALID_PAYMENT");
    expect(await countOrders()).toBe(0);
    expect(await stockOf("ACC-MOU-001")).toBe(10);
  });

  it.each([
    ["no lines", { items: [] }],
    ["zero quantity", { items: [{ productId: MOUSE, quantity: 0 }] }],
    ["negative quantity", { items: [{ productId: MOUSE, quantity: -1 }] }],
    ["fractional quantity", { items: [{ productId: MOUSE, quantity: 1.5 }] }],
    ["text quantity", { items: [{ productId: MOUSE, quantity: "2" }] }],
    ["a quantity too large for the database", { items: [{ productId: MOUSE, quantity: 2 ** 40 }] }],
    ["unknown payment status", { paymentStatus: "FREE" }],
    ["unknown payment method", { paymentMethod: "CHEQUE" }],
    ["three decimals in the paid amount", { paymentStatus: "PARTIAL", paidAmount: 10.555 }],
    ["missing customer", { customerId: undefined }],
  ])("returns 400 for %s", async (_label, overrides) => {
    const response = await createOrder(overrides);
    expect(response.status).toBe(400);
    expect((await response.json()).error.code).toBe("VALIDATION_ERROR");
  });

  it("returns 404 for an unknown customer or product", async () => {
    const noCustomer = await createOrder({ customerId: 9999 });
    expect(noCustomer.status).toBe(404);
    expect((await noCustomer.json()).error.code).toBe("CUSTOMER_NOT_FOUND");

    const noProduct = await createOrder({ items: [{ productId: 9999, quantity: 1 }] });
    expect(noProduct.status).toBe(404);
    expect((await noProduct.json()).error.code).toBe("PRODUCT_NOT_FOUND");
  });

  it("returns 409 when one line exceeds the stock, and keeps all stock unchanged", async () => {
    const response = await createOrder({
      items: [
        { productId: MOUSE, quantity: 1 },
        { productId: MONITOR, quantity: 3 },
      ],
    });
    expect(response.status).toBe(409);
    expect((await response.json()).error).toMatchObject({
      code: "INSUFFICIENT_STOCK",
      shortages: [{ productId: MONITOR, title: "27-inch IPS Monitor", requested: 3, available: 2 }],
    });
    expect(await countOrders()).toBe(0);
    expect(await stockOf("ACC-MOU-001")).toBe(10);
    expect(await stockOf("DSP-MON-003")).toBe(2);
  });

  it("adds up repeated lines of one product before checking the stock", async () => {
    const tooMany = await createOrder({
      items: [
        { productId: KEYBOARD, quantity: 3 },
        { productId: KEYBOARD, quantity: 3 },
      ],
    });
    expect(tooMany.status).toBe(409);

    const allowed = await createOrder({
      items: [
        { productId: KEYBOARD, quantity: 2 },
        { productId: KEYBOARD, quantity: 3 },
      ],
    });
    expect((await allowed.json()).data).toMatchObject({ lineCount: 1, totalQuantity: 5 });
    expect(await stockOf("ACC-KEY-002")).toBe(0);
  });

  it("never oversells when many orders arrive at the same time", async () => {
    const responses = await Promise.all(
      Array.from({ length: 8 }, () => createOrder({ items: [{ productId: KEYBOARD, quantity: 1 }] })),
    );
    const statuses = responses.map((response) => response.status);
    expect(statuses.filter((status) => status === 201)).toHaveLength(5);
    expect(statuses.filter((status) => status === 409)).toHaveLength(3);
    expect(await stockOf("ACC-KEY-002")).toBe(0);
    expect(await countOrders()).toBe(5);
  });

  it("does not deadlock when orders list the same products in opposite order", async () => {
    const forward = [
      { productId: MOUSE, quantity: 1 },
      { productId: HUB, quantity: 1 },
    ];
    const responses = await Promise.all(
      Array.from({ length: 8 }, (_, index) =>
        createOrder({ items: index % 2 ? forward : [...forward].reverse() }),
      ),
    );
    expect(responses.every((response) => response.status === 201)).toBe(true);
    expect(await stockOf("ACC-MOU-001")).toBe(2);
  });
});

describe("GET /api/orders", () => {
  async function seedOrders(): Promise<void> {
    await createOrder();
    await createOrder({ customerId: NUSRAT, paymentStatus: "PARTIAL", paidAmount: 100 });
    await createOrder({ customerId: NUSRAT, paymentStatus: "DUE" });
  }

  async function listCodes(queryString: string): Promise<string[]> {
    const response = await GET(get(`/api/orders${queryString}`));
    expect(response.status).toBe(200);
    const body = await response.json();
    return body.data.map((order: { orderCode: string }) => order.orderCode);
  }

  it("lists the newest orders first", async () => {
    await seedOrders();
    expect(await listCodes("")).toEqual(["#ORD-1003", "#ORD-1002", "#ORD-1001"]);
  });

  it("returns an empty list when nothing matches", async () => {
    expect(await listCodes("")).toEqual([]);
  });

  it.each([
    ["#ORD-1002", ["#ORD-1002"]],
    ["ord-1002", ["#ORD-1002"]],
    ["1003", ["#ORD-1003"]],
    ["nusrat", ["#ORD-1003", "#ORD-1002"]],
    ["01711", ["#ORD-1001"]],
    ["+8801711000001", ["#ORD-1001"]],
    ["nobody", []],
  ])("search %j finds the matching orders", async (search, expected) => {
    await seedOrders();
    expect(await listCodes(`?search=${encodeURIComponent(search)}`)).toEqual(expected);
  });

  it("filters by payment status, alone and with a search", async () => {
    await seedOrders();
    expect(await listCodes("?paymentStatus=PARTIAL")).toEqual(["#ORD-1002"]);
    expect(await listCodes("?search=nusrat&paymentStatus=DUE")).toEqual(["#ORD-1003"]);
    expect(await listCodes("?search=rahim&paymentStatus=DUE")).toEqual([]);
    expect(await listCodes("?search=&paymentStatus=")).toHaveLength(3);
  });

  it("splits the list into pages and reports the total", async () => {
    await seedOrders();
    const response = await GET(get("/api/orders?page=2&pageSize=2"));
    const body = await response.json();
    expect(body.data.map((order: { orderCode: string }) => order.orderCode)).toEqual(["#ORD-1001"]);
    expect(body.meta).toEqual({ page: 2, pageSize: 2, total: 3 });
  });

  it.each(["?paymentStatus=FREE", "?page=0", "?pageSize=1000", "?page=abc"])(
    "returns 400 for %s",
    async (queryString) => {
      expect((await GET(get(`/api/orders${queryString}`))).status).toBe(400);
    },
  );
});

describe("database constraints", () => {
  it("reject an order whose amounts break the payment rules", async () => {
    const insert = query(
      `INSERT INTO orders (customer_id, payment_status, payment_method, total_amount, paid_amount, due_amount)
       VALUES (1, 'PAID', 'CASH', 100, 50, 50)`,
    );
    await expect(insert).rejects.toThrow("orders_status_matches_amounts");
  });

  it("reject negative stock", async () => {
    await expect(query("UPDATE products SET stock = -1 WHERE id = 1")).rejects.toThrow(
      "products_stock_not_negative",
    );
  });
});
