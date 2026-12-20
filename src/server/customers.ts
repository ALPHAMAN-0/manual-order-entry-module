import type { CreateCustomerInput } from "@/lib/schemas";
import { containsPattern, phoneDigits } from "@/lib/search";
import type { Customer } from "@/lib/types";
import { getPool } from "./db";
import { AppError } from "./errors";

const MAX_RESULTS = 50;

export async function searchCustomers(search: string): Promise<Customer[]> {
  const digits = phoneDigits(search);
  const { rows } = await getPool().query<Customer>(
    `SELECT id, name, phone, address
       FROM customers
      WHERE name ILIKE $1 OR phone LIKE $2
      ORDER BY name, id
      LIMIT $3`,
    [containsPattern(search), digits && containsPattern(digits), MAX_RESULTS],
  );
  return rows;
}

export async function createCustomer(input: CreateCustomerInput): Promise<Customer> {
  // The UNIQUE constraint decides, so two requests at the same moment cannot both succeed.
  const { rows } = await getPool().query<Customer>(
    `INSERT INTO customers (name, phone, address)
     VALUES ($1, $2, $3)
     ON CONFLICT (phone) DO NOTHING
     RETURNING id, name, phone, address`,
    [input.name, input.phone, input.address],
  );
  const [customer] = rows;
  if (!customer) {
    const message = "A customer with this phone number already exists.";
    throw new AppError(409, "DUPLICATE_PHONE", message, { fields: { phone: message } });
  }
  return customer;
}
