import type { Client } from "pg";
import type { PaymentMethod, PaymentStatus } from "../../src/lib/types";
import { placeOrder } from "../../src/server/orders";

const DEMO_LOCK_ID = 72_002;

const PRODUCTS = [
  { sku: "ACC-WEB-101", title: "Full HD Webcam", unitPrice: "3200.00", stock: 24 },
  { sku: "AUD-HDS-102", title: "Bluetooth Headset", unitPrice: "2950.00", stock: 30 },
  { sku: "AUD-SPK-103", title: "Desktop Speaker Pair", unitPrice: "1450.00", stock: 18 },
  { sku: "STO-SSD-104", title: "1 TB Portable SSD", unitPrice: "9800.00", stock: 15 },
  { sku: "STO-USB-105", title: "64 GB Flash Drive", unitPrice: "650.00", stock: 90 },
  { sku: "NET-RTR-106", title: "Dual-band Wi-Fi Router", unitPrice: "3750.00", stock: 16 },
  { sku: "PWR-UPS-107", title: "650 VA UPS", unitPrice: "4200.00", stock: 12 },
  { sku: "PRT-LSR-108", title: "Mono Laser Printer", unitPrice: "16500.00", stock: 4 },
  { sku: "DSP-MON-109", title: "24-inch Office Monitor", unitPrice: "14900.00", stock: 14 },
  { sku: "CAB-HDM-110", title: "HDMI Cable 2 m", unitPrice: "380.50", stock: 80 },
] as const;

const CUSTOMERS = [
  { name: "Tanvir Hasan", phone: "01310000101", address: "House 8, Road 11, Banani, Dhaka" },
  { name: "Farzana Akter", phone: "01410000102", address: "Zindabazar, Sylhet" },
  { name: "Mahmudul Islam", phone: "01510000103", address: "Shaheb Bazar, Rajshahi" },
  { name: "Sadia Rahman", phone: "01610000104", address: "Block C, Bashundhara R/A, Dhaka" },
  { name: "Arif Chowdhury", phone: "01710000105", address: "GEC Circle, Chattogram" },
  { name: "Jannatul Ferdous", phone: "01810000106", address: "Sonadanga, Khulna" },
  { name: "Imran Kabir", phone: "01910000107", address: "Mirpur 10, Dhaka" },
  { name: "Sharmin Sultana", phone: "01310000108", address: "Kandirpar, Cumilla" },
] as const;

type CustomerName = (typeof CUSTOMERS)[number]["name"];
type Sku = (typeof PRODUCTS)[number]["sku"];

interface DemoOrder {
  customer: CustomerName;
  items: Partial<Record<Sku, number>>;
  status: PaymentStatus;
  method: PaymentMethod;
  paid?: number;
}

const ORDERS: DemoOrder[] = [
  { customer: "Tanvir Hasan", items: { "ACC-WEB-101": 2, "AUD-HDS-102": 2 }, status: "PAID", method: "BKASH" },
  { customer: "Farzana Akter", items: { "STO-USB-105": 5 }, status: "PAID", method: "CASH" },
  { customer: "Imran Kabir", items: { "DSP-MON-109": 2, "CAB-HDM-110": 2 }, status: "PARTIAL", method: "BANK_TRANSFER", paid: 15000 },
  { customer: "Sadia Rahman", items: { "NET-RTR-106": 1 }, status: "PAID", method: "NAGAD" },
  { customer: "Mahmudul Islam", items: { "PWR-UPS-107": 3 }, status: "DUE", method: "BANK_TRANSFER" },
  { customer: "Arif Chowdhury", items: { "PRT-LSR-108": 1, "STO-USB-105": 2 }, status: "PAID", method: "POS_CARD" },
  { customer: "Sharmin Sultana", items: { "AUD-SPK-103": 1 }, status: "PAID", method: "CASH" },
  { customer: "Jannatul Ferdous", items: { "STO-SSD-104": 1, "STO-USB-105": 3 }, status: "PARTIAL", method: "BKASH", paid: 6000 },
  { customer: "Tanvir Hasan", items: { "CAB-HDM-110": 6 }, status: "PAID", method: "BKASH" },
  { customer: "Imran Kabir", items: { "ACC-WEB-101": 4, "AUD-HDS-102": 4, "CAB-HDM-110": 4 }, status: "PARTIAL", method: "BANK_TRANSFER", paid: 12500.5 },
  { customer: "Farzana Akter", items: { "AUD-HDS-102": 1 }, status: "DUE", method: "CASH" },
  { customer: "Sadia Rahman", items: { "DSP-MON-109": 1, "PWR-UPS-107": 1 }, status: "PAID", method: "POS_CARD" },
  { customer: "Arif Chowdhury", items: { "NET-RTR-106": 4 }, status: "PAID", method: "BANK_TRANSFER" },
  { customer: "Mahmudul Islam", items: { "STO-USB-105": 20 }, status: "PARTIAL", method: "NAGAD", paid: 5000 },
  { customer: "Jannatul Ferdous", items: { "AUD-SPK-103": 2, "CAB-HDM-110": 1 }, status: "PAID", method: "BKASH" },
  { customer: "Sharmin Sultana", items: { "STO-SSD-104": 2 }, status: "DUE", method: "BANK_TRANSFER" },
  { customer: "Tanvir Hasan", items: { "PRT-LSR-108": 1 }, status: "PARTIAL", method: "POS_CARD", paid: 8000 },
  { customer: "Sadia Rahman", items: { "AUD-HDS-102": 2, "STO-USB-105": 4 }, status: "PAID", method: "NAGAD" },
  { customer: "Imran Kabir", items: { "PWR-UPS-107": 4, "NET-RTR-106": 2 }, status: "PAID", method: "BANK_TRANSFER" },
  { customer: "Farzana Akter", items: { "ACC-WEB-101": 1 }, status: "PAID", method: "BKASH" },
  { customer: "Arif Chowdhury", items: { "DSP-MON-109": 3, "CAB-HDM-110": 3 }, status: "PARTIAL", method: "BANK_TRANSFER", paid: 20000 },
  { customer: "Mahmudul Islam", items: { "AUD-SPK-103": 3 }, status: "PAID", method: "CASH" },
  { customer: "Sharmin Sultana", items: { "STO-USB-105": 10, "STO-SSD-104": 1 }, status: "PAID", method: "POS_CARD" },
  { customer: "Jannatul Ferdous", items: { "ACC-WEB-101": 2 }, status: "DUE", method: "NAGAD" },
  { customer: "Tanvir Hasan", items: { "NET-RTR-106": 1, "CAB-HDM-110": 2 }, status: "PAID", method: "BKASH" },
  { customer: "Sadia Rahman", items: { "PRT-LSR-108": 2 }, status: "PARTIAL", method: "BANK_TRANSFER", paid: 10000 },
  { customer: "Imran Kabir", items: { "STO-SSD-104": 3 }, status: "PAID", method: "BANK_TRANSFER" },
  { customer: "Farzana Akter", items: { "CAB-HDM-110": 2, "STO-USB-105": 2 }, status: "PAID", method: "CASH" },
  { customer: "Arif Chowdhury", items: { "AUD-HDS-102": 6 }, status: "DUE", method: "BANK_TRANSFER" },
  { customer: "Sharmin Sultana", items: { "PWR-UPS-107": 1, "NET-RTR-106": 1 }, status: "PAID", method: "BKASH" },
  { customer: "Mahmudul Islam", items: { "DSP-MON-109": 1 }, status: "PARTIAL", method: "NAGAD", paid: 4900 },
  { customer: "Jannatul Ferdous", items: { "AUD-SPK-103": 1, "ACC-WEB-101": 1, "STO-USB-105": 1 }, status: "PAID", method: "POS_CARD" },
];

export interface DemoSeedResult {
  products: number;
  customers: number;
  orders: number;
}

export async function seedDemo(client: Client): Promise<DemoSeedResult> {
  await client.query("BEGIN");
  try {
    await client.query("SELECT pg_advisory_xact_lock($1)", [DEMO_LOCK_ID]);
    const products = await insertProducts(client);
    const customers = await insertCustomers(client);
    const orders = (await hasDemoOrders(client)) ? 0 : await insertOrders(client);
    await client.query("COMMIT");
    return { products, customers, orders };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  }
}

async function insertProducts(client: Client): Promise<number> {
  let added = 0;
  for (const { sku, title, unitPrice, stock } of PRODUCTS) {
    const { rowCount } = await client.query(
      `INSERT INTO products (sku, title, unit_price, stock) VALUES ($1, $2, $3, $4)
       ON CONFLICT (sku) DO NOTHING`,
      [sku, title, unitPrice, stock],
    );
    added += rowCount ?? 0;
  }
  return added;
}

async function insertCustomers(client: Client): Promise<number> {
  let added = 0;
  for (const { name, phone, address } of CUSTOMERS) {
    const { rowCount } = await client.query(
      `INSERT INTO customers (name, phone, address) VALUES ($1, $2, $3)
       ON CONFLICT (phone) DO NOTHING`,
      [name, phone, address],
    );
    added += rowCount ?? 0;
  }
  return added;
}

async function hasDemoOrders(client: Client): Promise<boolean> {
  const { rowCount } = await client.query(
    "SELECT 1 FROM order_items WHERE product_sku = ANY($1::text[]) LIMIT 1",
    [PRODUCTS.map((product) => product.sku)],
  );
  return Boolean(rowCount);
}

async function insertOrders(client: Client): Promise<number> {
  const productIds = await idsBy(client, "SELECT sku AS key, id FROM products");
  const customerIds = await idsBy(client, "SELECT phone AS key, id FROM customers");
  const phones = new Map<string, string>(CUSTOMERS.map(({ name, phone }) => [name, phone]));

  const { rows } = await client.query<{ start: string }>(
    "SELECT greatest(max(created_at), now() - interval '30 days')::text AS start FROM orders",
  );
  const start = rows[0]?.start;

  for (const [index, order] of ORDERS.entries()) {
    const saved = await placeOrder(client, {
      customerId: idOf(customerIds, phones.get(order.customer)),
      items: Object.entries(order.items).map(([sku, quantity]) => ({
        productId: idOf(productIds, sku),
        quantity,
      })),
      paymentStatus: order.status,
      paymentMethod: order.method,
      paidAmount: order.paid,
    });
    await client.query(
      `UPDATE orders
          SET created_at = $2::timestamptz + (now() - $2::timestamptz) * $3::float8
        WHERE id = $1`,
      [saved.id, start, (index + 1) / (ORDERS.length + 1)],
    );
  }
  return ORDERS.length;
}

async function idsBy(client: Client, sql: string): Promise<Map<string, number>> {
  const { rows } = await client.query<{ key: string; id: number }>(sql);
  return new Map(rows.map(({ key, id }) => [key, id]));
}

function idOf(ids: Map<string, number>, key: string | undefined): number {
  const id = key === undefined ? undefined : ids.get(key);
  if (id === undefined) throw new Error(`Demo data refers to something that does not exist: ${key}`);
  return id;
}
