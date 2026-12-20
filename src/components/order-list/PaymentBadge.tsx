import { PAYMENT_STATUS_LABELS } from "@/lib/labels";
import type { PaymentStatus } from "@/lib/types";

const COLORS: Record<PaymentStatus, string> = {
  PAID: "bg-green-100 text-green-900",
  PARTIAL: "bg-amber-100 text-amber-900",
  DUE: "bg-red-100 text-red-900",
};

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${COLORS[status]}`}>
      {PAYMENT_STATUS_LABELS[status]}
    </span>
  );
}
