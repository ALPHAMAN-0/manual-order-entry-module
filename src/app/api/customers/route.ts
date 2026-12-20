import type { NextRequest } from "next/server";
import { createCustomerSchema, searchCustomersSchema } from "@/lib/schemas";
import { createCustomer, searchCustomers } from "@/server/customers";
import { created, handle, ok, parseBody, parseQuery } from "@/server/http";

export async function GET(request: NextRequest) {
  return handle(async () => {
    const { search } = parseQuery(request, searchCustomersSchema);
    return ok(await searchCustomers(search));
  });
}

export async function POST(request: NextRequest) {
  return handle(async () => {
    const input = await parseBody(request, createCustomerSchema);
    return created(await createCustomer(input));
  });
}
