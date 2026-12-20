import { formatBDT, fromPaisa } from "./money";
import type { PaymentStatus } from "./types";

interface SettlementInput {
  status: PaymentStatus;
  totalPaisa: number;
  /** Required for a partial payment. For the other modes it is optional, but must match. */
  paidPaisa?: number;
}

export type Settlement =
  | { ok: true; paidPaisa: number; duePaisa: number }
  | { ok: false; message: string };

/**
 * The payment rules, used by both the order form and the API:
 * PAID: paid = total. PARTIAL: 0 < paid < total. DUE: paid = 0.
 */
export function settlePayment({ status, totalPaisa, paidPaisa }: SettlementInput): Settlement {
  const total = formatBDT(fromPaisa(totalPaisa));

  switch (status) {
    case "PAID":
      if (paidPaisa !== undefined && paidPaisa !== totalPaisa) {
        return { ok: false, message: `For full pay, the paid amount must equal the order total (${total}).` };
      }
      return { ok: true, paidPaisa: totalPaisa, duePaisa: 0 };

    case "PARTIAL":
      if (paidPaisa === undefined || paidPaisa <= 0 || paidPaisa >= totalPaisa) {
        return { ok: false, message: `For partial pay, enter an amount above 0 and below ${total}.` };
      }
      return { ok: true, paidPaisa, duePaisa: totalPaisa - paidPaisa };

    case "DUE":
      if (paidPaisa !== undefined && paidPaisa !== 0) {
        return { ok: false, message: "For due / unpaid, the paid amount must be 0." };
      }
      return { ok: true, paidPaisa: 0, duePaisa: totalPaisa };
  }
}
