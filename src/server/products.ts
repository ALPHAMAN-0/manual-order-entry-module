import type { Product } from "@/lib/types";
import { getPool } from "./db";

interface ProductRow {
  id: number;
  sku: string;
  title: string;
  unit_price: string; // pg returns NUMERIC as text
  stock: number;
}

export async function listProducts(): Promise<Product[]> {
  const { rows } = await getPool().query<ProductRow>(
    "SELECT id, sku, title, unit_price, stock FROM products ORDER BY title, id",
  );
  return rows.map((row) => ({
    id: row.id,
    sku: row.sku,
    title: row.title,
    unitPrice: Number(row.unit_price),
    stock: row.stock,
  }));
}
