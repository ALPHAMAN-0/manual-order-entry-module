import type { NextRequest } from "next/server";
import { createOrderSchema, listOrdersSchema } from "@/lib/schemas";
import { created, handle, ok, parseBody, parseQuery } from "@/server/http";
import { createOrder, listOrders } from "@/server/orders";

export async function GET(request: NextRequest) {
  return handle(async () => {
    const input = parseQuery(request, listOrdersSchema);
    const { orders, total } = await listOrders(input);
    return ok(orders, { page: input.page, pageSize: input.pageSize, total });
  });
}

export async function POST(request: NextRequest) {
  return handle(async () => {
    const input = await parseBody(request, createOrderSchema);
    return created(await createOrder(input));
  });
}
