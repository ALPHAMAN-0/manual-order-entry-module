export const PAYMENT_STATUSES = ["PAID", "PARTIAL", "DUE"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_METHODS = ["CASH", "BKASH", "NAGAD", "BANK_TRANSFER", "POS_CARD"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export type OrderSource = "ADMIN_MANUAL";

export interface Customer {
  id: number;
  name: string;
  phone: string;
  address: string;
}

export interface Product {
  id: number;
  sku: string;
  title: string;
  unitPrice: number;
  stock: number;
}

export interface OrderSummary {
  id: number;
  orderCode: string;
  source: OrderSource;
  customer: Pick<Customer, "id" | "name" | "phone">;
  primaryItem: string;
  lineCount: number;
  totalQuantity: number;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  createdAt: string;
}

export interface PageMeta {
  page: number;
  pageSize: number;
  total: number;
}

export interface StockShortage {
  productId: number;
  title: string;
  requested: number;
  available: number;
}

export type ErrorCode =
  | "INVALID_JSON"
  | "VALIDATION_ERROR"
  | "INVALID_PAYMENT"
  | "CUSTOMER_NOT_FOUND"
  | "PRODUCT_NOT_FOUND"
  | "DUPLICATE_PHONE"
  | "INSUFFICIENT_STOCK"
  | "INTERNAL_ERROR";

export interface ApiErrorBody {
  code: ErrorCode;
  message: string;
  fields?: Record<string, string>;
  shortages?: StockShortage[];
}
