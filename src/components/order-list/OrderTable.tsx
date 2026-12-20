import type { ReactNode } from "react";
import { ORDER_SOURCE_LABELS, PAYMENT_METHOD_LABELS } from "@/lib/labels";
import { formatBDT } from "@/lib/money";
import type { OrderSummary } from "@/lib/types";
import { PaymentBadge } from "./PaymentBadge";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Dhaka",
});

const COLUMNS = [
  { label: "Order ID", className: "" },
  { label: "Customer", className: "" },
  { label: "Products", className: "" },
  { label: "Quantity", className: "text-right" },
  { label: "Total (BDT)", className: "text-right" },
  { label: "Payment", className: "" },
  { label: "Paid (BDT)", className: "text-right" },
  { label: "Due (BDT)", className: "text-right" },
] as const;

/**
 * A table on wide screens, and one card per order on small screens.
 * The roles are written out because changing "display" can remove table semantics.
 */
export function OrderTable({ orders }: { orders: OrderSummary[] }) {
  return (
    <table role="table" className="block w-full text-sm lg:table">
      <caption className="sr-only">Saved orders, newest first</caption>
      <thead role="rowgroup" className="sr-only lg:not-sr-only lg:table-header-group">
        <tr role="row" className="border-b border-line text-left text-xs text-muted">
          {COLUMNS.map(({ label, className }) => (
            <th
              key={label}
              role="columnheader"
              scope="col"
              className={`px-3 py-3 font-medium whitespace-nowrap first:pl-5 last:pr-5 ${className}`}
            >
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup" className="block divide-y divide-line lg:table-row-group">
        {orders.map((order) => (
          <tr key={order.id} role="row" className="block px-4 py-3 align-top lg:table-row lg:p-0">
            <Cell label="Order ID">
              <span className="font-semibold whitespace-nowrap tabular-nums">{order.orderCode}</span>{" "}
              <span className="inline-block rounded border border-line bg-canvas px-1.5 py-0.5 text-xs whitespace-nowrap text-muted">
                {ORDER_SOURCE_LABELS[order.source]}
              </span>
              <time dateTime={order.createdAt} className="block text-xs whitespace-nowrap text-muted">
                {dateFormat.format(new Date(order.createdAt))}
              </time>
            </Cell>
            <Cell label="Customer">
              <span className="block break-words">{order.customer.name}</span>
              <span className="block tabular-nums text-muted">{order.customer.phone}</span>
            </Cell>
            <Cell label="Products">
              {order.primaryItem}
              {order.lineCount > 1 ? (
                <span className="whitespace-nowrap text-muted"> + {order.lineCount - 1} more</span>
              ) : null}
            </Cell>
            <Cell label="Quantity" numeric>
              {order.totalQuantity}
            </Cell>
            <Cell label="Total (BDT)" numeric>
              <span className="font-semibold">{formatBDT(order.totalAmount)}</span>
            </Cell>
            <Cell label="Payment">
              <PaymentBadge status={order.paymentStatus} />
              <span className="block text-muted">{PAYMENT_METHOD_LABELS[order.paymentMethod]}</span>
            </Cell>
            <Cell label="Paid (BDT)" numeric>
              {formatBDT(order.paidAmount)}
            </Cell>
            <Cell label="Due (BDT)" numeric>
              {formatBDT(order.dueAmount)}
            </Cell>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

interface CellProps {
  label: string;
  numeric?: boolean;
  children: ReactNode;
}

function Cell({ label, numeric = false, children }: CellProps) {
  return (
    <td
      role="cell"
      className={`flex justify-between gap-4 py-1 lg:table-cell lg:px-3 lg:py-3 lg:first:pl-5 lg:last:pr-5 ${numeric ? "whitespace-nowrap tabular-nums" : ""}`}
    >
      <span aria-hidden className="shrink-0 text-muted lg:hidden">
        {label}
      </span>
      <div className={`min-w-0 text-right ${numeric ? "" : "lg:text-left"}`}>{children}</div>
    </td>
  );
}
