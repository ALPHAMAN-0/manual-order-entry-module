import { fromPaisa, hasAtMostTwoDecimals, toPaisa } from "./money";
import { settlePayment } from "./payment";
import type { CreateOrderInput } from "./schemas";
import type { Customer, PaymentMethod, PaymentStatus, Product } from "./types";

export interface DraftLine {
  key: string;
  productId: number | null;
  /** Kept as typed, so the field can be empty while the user edits it. */
  quantity: string;
}

/** Everything the user has entered in the order form. */
export interface OrderDraft {
  customer: Customer | null;
  lines: DraftLine[];
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  paidAmount: string;
}

export type DraftAction =
  | { type: "customerSelected"; customer: Customer | null }
  | { type: "lineAdded" }
  | { type: "lineRemoved"; key: string }
  | { type: "lineChanged"; key: string; patch: Partial<Omit<DraftLine, "key">> }
  | {
      type: "paymentChanged";
      patch: Partial<Pick<OrderDraft, "paymentStatus" | "paymentMethod" | "paidAmount">>;
    }
  | { type: "reset" };

let lastLineKey = 0;

function createLine(): DraftLine {
  lastLineKey += 1;
  return { key: `line-${lastLineKey}`, productId: null, quantity: "1" };
}

export function createDraft(): OrderDraft {
  return {
    customer: null,
    lines: [createLine()],
    paymentStatus: "PAID",
    paymentMethod: "CASH",
    paidAmount: "",
  };
}

export function draftReducer(draft: OrderDraft, action: DraftAction): OrderDraft {
  switch (action.type) {
    case "customerSelected":
      return { ...draft, customer: action.customer };
    case "lineAdded":
      return { ...draft, lines: [...draft.lines, createLine()] };
    case "lineRemoved": {
      const lines = draft.lines.filter((line) => line.key !== action.key);
      return { ...draft, lines: lines.length > 0 ? lines : [createLine()] };
    }
    case "lineChanged":
      return {
        ...draft,
        lines: draft.lines.map((line) =>
          line.key === action.key ? { ...line, ...action.patch } : line,
        ),
      };
    case "paymentChanged":
      return { ...draft, ...action.patch };
    case "reset":
      return createDraft();
  }
}

export interface EvaluatedLine {
  key: string;
  product: Product | null;
  /** Null when the typed quantity is not a positive whole number. */
  quantity: number | null;
  subtotal: number;
  error: string | null;
}

export interface EvaluatedDraft {
  lines: EvaluatedLine[];
  totalQuantity: number;
  total: number;
  paid: number;
  due: number;
  paymentError: string | null;
  /** What the user still has to fix before the order can be saved. */
  problems: string[];
  /** The request body, or null while the form is incomplete or invalid. */
  payload: CreateOrderInput | null;
}

function parseQuantity(text: string): number | null {
  if (!/^\d+$/.test(text.trim())) return null;
  const quantity = Number(text);
  return Number.isSafeInteger(quantity) && quantity >= 1 ? quantity : null;
}

function parseAmount(text: string): number | null {
  if (!/^\d+(\.\d*)?$/.test(text.trim())) return null;
  const amount = Number(text);
  return Number.isFinite(amount) && hasAtMostTwoDecimals(amount) ? amount : null;
}

function evaluateLine(line: DraftLine, products: Product[]): EvaluatedLine {
  const product = products.find((candidate) => candidate.id === line.productId) ?? null;
  const quantity = parseQuantity(line.quantity);

  let error: string | null = null;
  if (quantity === null) error = "Enter a whole number, 1 or more.";
  else if (product && quantity > product.stock) {
    error = product.stock === 0 ? "Out of stock." : `Only ${product.stock} in stock.`;
  }

  const subtotalPaisa = product && quantity ? toPaisa(product.unitPrice) * quantity : 0;
  return { key: line.key, product, quantity, subtotal: fromPaisa(subtotalPaisa), error };
}

/** Works out subtotals, totals, settlement and errors from what the user has typed. */
export function evaluateDraft(draft: OrderDraft, products: Product[]): EvaluatedDraft {
  const lines = draft.lines.map((line) => evaluateLine(line, products));
  const totalPaisa = lines.reduce((sum, line) => sum + toPaisa(line.subtotal), 0);
  const totalQuantity = lines.reduce(
    (sum, line) => sum + (line.product ? (line.quantity ?? 0) : 0),
    0,
  );

  const typedAmount = parseAmount(draft.paidAmount);
  const settlement = settlePayment({
    status: draft.paymentStatus,
    totalPaisa,
    paidPaisa:
      draft.paymentStatus === "PARTIAL" && typedAmount !== null ? toPaisa(typedAmount) : undefined,
  });
  const paid = settlement.ok ? fromPaisa(settlement.paidPaisa) : 0;
  const due = settlement.ok ? fromPaisa(settlement.duePaisa) : fromPaisa(totalPaisa);

  const items = lines.flatMap((line) =>
    line.product && line.quantity !== null && !line.error
      ? [{ productId: line.product.id, quantity: line.quantity }]
      : [],
  );
  const problems = [
    ...(draft.customer ? [] : ["Select a customer."]),
    ...lines.flatMap((line, index) => {
      const problem = line.product ? line.error : "Choose a product.";
      return problem ? [`Line ${index + 1}: ${problem}`] : [];
    }),
    // Without a total there is nothing to compare the paid amount with yet.
    ...(settlement.ok || totalPaisa === 0 ? [] : [settlement.message]),
  ];

  return {
    lines,
    totalQuantity,
    total: fromPaisa(totalPaisa),
    paid,
    due,
    paymentError: settlement.ok ? null : settlement.message,
    problems,
    payload:
      problems.length === 0 && draft.customer
        ? {
            customerId: draft.customer.id,
            items,
            paymentStatus: draft.paymentStatus,
            paymentMethod: draft.paymentMethod,
            paidAmount: paid,
          }
        : null,
  };
}
