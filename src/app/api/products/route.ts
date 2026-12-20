import { handle, ok } from "@/server/http";
import { listProducts } from "@/server/products";

export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => ok(await listProducts()));
}
