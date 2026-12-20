import { z } from "zod";
import { hasAtMostTwoDecimals } from "./money";
import { normalizePhone } from "./phone";
import { PAYMENT_METHODS, PAYMENT_STATUSES } from "./types";

const MAX_INTEGER = 2_147_483_647; // largest value of a PostgreSQL INTEGER
const MAX_LINES = 100;

const hasNoNullByte = (text: string) => !text.includes("\0");

function requiredText(label: string, max: number) {
  return z
    .string({ error: `${label} is required.` })
    .trim()
    .min(1, `${label} is required.`)
    .max(max, `${label} can have at most ${max} characters.`)
    .refine(hasNoNullByte, `${label} contains a character that is not allowed.`);
}

const searchText = z
  .string()
  .trim()
  .max(100, "Search text can have at most 100 characters.")
  .refine(hasNoNullByte, "Search text contains a character that is not allowed.")
  .default("");

const recordId = (message: string) => z.int({ error: message }).min(1, message).max(MAX_INTEGER, message);

export const createCustomerSchema = z.object({
  name: requiredText("Name", 120),
  phone: requiredText("Phone number", 30).transform((value, context) => {
    const phone = normalizePhone(value);
    if (!phone) {
      context.addIssue({
        code: "custom",
        message: "Enter a valid Bangladeshi mobile number, for example 01711000001.",
      });
      return z.NEVER;
    }
    return phone;
  }),
  address: requiredText("Delivery address", 500),
});

const quantityMessage = "Quantity must be a whole number, 1 or more.";

export const createOrderSchema = z.object({
  customerId: recordId("Select a customer."),
  items: z
    .array(
      z.object({
        productId: recordId("Select a product."),
        quantity: z
          .int({ error: quantityMessage })
          .min(1, quantityMessage)
          .max(MAX_INTEGER, "Quantity is too large."),
      }),
      { error: "Add at least one product." },
    )
    .min(1, "Add at least one product.")
    .max(MAX_LINES, `An order can have at most ${MAX_LINES} lines.`),
  paymentStatus: z.enum(PAYMENT_STATUSES, { error: "Select a payment status." }),
  paymentMethod: z.enum(PAYMENT_METHODS, { error: "Select a payment method." }),
  paidAmount: z
    .number({ error: "Paid amount must be a number." })
    .min(0, "Paid amount cannot be negative.")
    .max(999_999_999_999, "Paid amount is too large.")
    .refine(hasAtMostTwoDecimals, "Paid amount can have at most two decimals.")
    .optional(),
});

export const searchCustomersSchema = z.object({ search: searchText });

export const listOrdersSchema = z.object({
  search: searchText,
  paymentStatus: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.enum(PAYMENT_STATUSES, { error: "Payment status must be PAID, PARTIAL or DUE." }).optional(),
  ),
  page: z.coerce.number().int().min(1).max(1_000_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateCustomerInput = z.output<typeof createCustomerSchema>;
export type CreateOrderInput = z.output<typeof createOrderSchema>;
export type ListOrdersInput = z.output<typeof listOrdersSchema>;
