import type { OrderSource, PaymentMethod, PaymentStatus } from "./types";

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH: "Cash",
  BKASH: "bKash",
  NAGAD: "Nagad",
  BANK_TRANSFER: "Bank Transfer",
  POS_CARD: "POS Card",
};

/** Names for the choices in the order form. */
export const PAYMENT_MODE_LABELS: Record<PaymentStatus, string> = {
  PAID: "Full Pay",
  PARTIAL: "Partial Pay",
  DUE: "Due / Unpaid",
};

/** Names for the status badges in the order list. */
export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PAID: "Paid",
  PARTIAL: "Partial",
  DUE: "Due-Unpaid",
};

export const ORDER_SOURCE_LABELS: Record<OrderSource, string> = {
  ADMIN_MANUAL: "Admin-Manual",
};
