import type { Pool, PoolClient } from "pg";
import { fromPaisa, toPaisa } from "@/lib/money";
import { settlePayment } from "@/lib/payment";
import type { CreateOrderInput, ListOrdersInput } from "@/lib/schemas";
import { containsPattern, phoneDigits } from "@/lib/search";
import type {
  OrderSource,
  OrderSummary,
  PaymentMethod,
  PaymentStatus,
  StockShortage,
} from "@/lib/types";
import { getPool, withTransaction } from "./db";
import { AppError } from "./errors";

interface LockedProductRow {
  id: number;
  sku: string;
  title: string;
  unit_price: string;
  stock: number;
}

interface OrderLine {
  product: LockedProductRow;
  quantity: number;
  unitPricePaisa: number;
  subtotalPaisa: number;
}

interface OrderSummaryRow {
  id: number;
  order_code: string;
  source: OrderSource;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod;
  total_amount: string;
  paid_amount: string;
  due_amount: string;
  created_at: Date;
  customer_id: number;
  customer_name: string;
  customer_phone: string;
  primary_item: string;
  line_count: number;
  total_quantity: string; // SUM returns BIGINT, which pg gives as text
}

const toNumeric = (paisa: number): string => fromPaisa(paisa).toFixed(2);

/**
 * Saves an order and deducts its stock in one transaction.
 * Prices always come from the database, never from the request.
 */
export async function createOrder(input: CreateOrderInput): Promise<OrderSummary> {
  return withTransaction(async (client) => {
    await assertCustomerExists(client, input.customerId);
    const lines = await lockAndPriceLines(client, input.items);

    const totalPaisa = lines.reduce((sum, line) => sum + line.subtotalPaisa, 0);
    const settlement = settlePayment({
      status: input.paymentStatus,
      totalPaisa,
      paidPaisa: input.paidAmount === undefined ? undefined : toPaisa(input.paidAmount),
    });
    if (!settlement.ok) {
      throw new AppError(400, "INVALID_PAYMENT", settlement.message, {
        fields: { paidAmount: settlement.message },
      });
    }

    const { rows } = await client.query<{ id: number }>(
      `INSERT INTO orders
         (customer_id, payment_status, payment_method, total_amount, paid_amount, due_amount)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [
        input.customerId,
        input.paymentStatus,
        input.paymentMethod,
        toNumeric(totalPaisa),
        toNumeric(settlement.paidPaisa),
        toNumeric(settlement.duePaisa),
      ],
    );
    const orderId = rows[0]?.id;
    if (orderId === undefined) throw new Error("INSERT INTO orders returned no row");

    await insertLines(client, orderId, lines);
    await deductStock(client, lines);
    return getOrderSummary(client, orderId);
  });
}

async function assertCustomerExists(client: PoolClient, customerId: number): Promise<void> {
  const { rowCount } = await client.query("SELECT 1 FROM customers WHERE id = $1", [customerId]);
  if (!rowCount) throw new AppError(404, "CUSTOMER_NOT_FOUND", "This customer does not exist.");
}

/** Locks the ordered products, checks their stock and works out each line subtotal. */
async function lockAndPriceLines(
  client: PoolClient,
  items: CreateOrderInput["items"],
): Promise<OrderLine[]> {
  // The same product on two lines counts as one line with the quantities added up.
  const quantities = new Map<number, number>();
  for (const { productId, quantity } of items) {
    quantities.set(productId, (quantities.get(productId) ?? 0) + quantity);
  }

  // FOR UPDATE makes other orders for these products wait, so the stock read here is
  // still correct when it is deducted. The fixed order by id prevents deadlocks.
  const { rows } = await client.query<LockedProductRow>(
    `SELECT id, sku, title, unit_price, stock
       FROM products
      WHERE id = ANY($1::int[])
      ORDER BY id
        FOR UPDATE`,
    [[...quantities.keys()]],
  );
  const products = new Map(rows.map((row) => [row.id, row]));

  const lines: OrderLine[] = [];
  const shortages: StockShortage[] = [];
  for (const [productId, quantity] of quantities) {
    const product = products.get(productId);
    if (!product) {
      throw new AppError(404, "PRODUCT_NOT_FOUND", `Product ${productId} does not exist.`);
    }
    if (quantity > product.stock) {
      shortages.push({
        productId,
        title: product.title,
        requested: quantity,
        available: product.stock,
      });
    }
    const unitPricePaisa = toPaisa(Number(product.unit_price));
    lines.push({ product, quantity, unitPricePaisa, subtotalPaisa: unitPricePaisa * quantity });
  }

  if (shortages.length > 0) {
    const summary = shortages
      .map(({ title, requested, available }) => `${title} (ordered ${requested}, in stock ${available})`)
      .join(", ");
    throw new AppError(409, "INSUFFICIENT_STOCK", `Not enough stock: ${summary}.`, { shortages });
  }
  return lines;
}

async function insertLines(client: PoolClient, orderId: number, lines: OrderLine[]): Promise<void> {
  await client.query(
    `INSERT INTO order_items
       (order_id, line_no, product_id, product_sku, product_title, unit_price, quantity, line_subtotal)
     SELECT $1, line.*
       FROM unnest($2::int[], $3::int[], $4::text[], $5::text[], $6::numeric[], $7::int[], $8::numeric[])
         AS line`,
    [
      orderId,
      lines.map((_, index) => index + 1),
      lines.map((line) => line.product.id),
      lines.map((line) => line.product.sku),
      lines.map((line) => line.product.title),
      lines.map((line) => toNumeric(line.unitPricePaisa)),
      lines.map((line) => line.quantity),
      lines.map((line) => toNumeric(line.subtotalPaisa)),
    ],
  );
}

async function deductStock(client: PoolClient, lines: OrderLine[]): Promise<void> {
  await client.query(
    `UPDATE products
        SET stock = stock - ordered.quantity
       FROM unnest($1::int[], $2::int[]) AS ordered (product_id, quantity)
      WHERE products.id = ordered.product_id`,
    [lines.map((line) => line.product.id), lines.map((line) => line.quantity)],
  );
}

const SELECT_SUMMARY = `
  SELECT o.id, o.order_code, o.source, o.payment_status, o.payment_method,
         o.total_amount, o.paid_amount, o.due_amount, o.created_at,
         c.id AS customer_id, c.name AS customer_name, c.phone AS customer_phone,
         items.primary_item, items.line_count, items.total_quantity
    FROM orders o
    JOIN customers c ON c.id = o.customer_id
   CROSS JOIN LATERAL (
         SELECT (array_agg(i.product_title ORDER BY i.line_no))[1] AS primary_item,
                count(*)::int AS line_count,
                sum(i.quantity) AS total_quantity
           FROM order_items i
          WHERE i.order_id = o.id
         ) items`;

function toSummary(row: OrderSummaryRow): OrderSummary {
  return {
    id: row.id,
    orderCode: `#${row.order_code}`,
    source: row.source,
    customer: { id: row.customer_id, name: row.customer_name, phone: row.customer_phone },
    primaryItem: row.primary_item,
    lineCount: row.line_count,
    totalQuantity: Number(row.total_quantity),
    totalAmount: Number(row.total_amount),
    paidAmount: Number(row.paid_amount),
    dueAmount: Number(row.due_amount),
    paymentStatus: row.payment_status,
    paymentMethod: row.payment_method,
    createdAt: row.created_at.toISOString(),
  };
}

async function getOrderSummary(client: Pool | PoolClient, orderId: number): Promise<OrderSummary> {
  const { rows } = await client.query<OrderSummaryRow>(`${SELECT_SUMMARY} WHERE o.id = $1`, [orderId]);
  const [row] = rows;
  if (!row) throw new Error(`Order ${orderId} was not found after saving it`);
  return toSummary(row);
}

const LIST_FILTER = `
  WHERE (o.order_code ILIKE $1 OR c.name ILIKE $2 OR c.phone LIKE $3)
    AND ($4::payment_status IS NULL OR o.payment_status = $4::payment_status)`;

export async function listOrders(
  input: ListOrdersInput,
): Promise<{ orders: OrderSummary[]; total: number }> {
  const digits = phoneDigits(input.search);
  const filterValues = [
    // Order IDs are shown as "#ORD-1001" but stored without the "#".
    containsPattern(input.search.replace(/^#/, "")),
    containsPattern(input.search),
    digits && containsPattern(digits),
    input.paymentStatus ?? null,
  ];

  const [page, count] = await Promise.all([
    getPool().query<OrderSummaryRow>(
      `${SELECT_SUMMARY} ${LIST_FILTER} ORDER BY o.id DESC LIMIT $5 OFFSET $6`,
      [...filterValues, input.pageSize, (input.page - 1) * input.pageSize],
    ),
    getPool().query<{ total: number }>(
      `SELECT count(*)::int AS total FROM orders o JOIN customers c ON c.id = o.customer_id ${LIST_FILTER}`,
      filterValues,
    ),
  ]);
  return { orders: page.rows.map(toSummary), total: count.rows[0]?.total ?? 0 };
}
