import type { ReactNode } from "react";
import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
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

const TABLE = "block w-full text-sm lg:table";
const BODY = "block divide-y divide-line lg:table-row-group";
const ROW = "block px-4 py-3 align-top lg:table-row lg:p-0";

export function OrderTable({ orders }: { orders: OrderSummary[] }) {
  return (
    <table role="table" className={TABLE}>
      <caption className="sr-only">Saved orders, newest first</caption>
      <TableHead />
      <tbody role="rowgroup" className={BODY}>
        {orders.map((order) => (
          <tr key={order.id} role="row" className={ROW}>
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

export function OrderTableSkeleton() {
  return (
    <SkeletonGroup label="Loading orders…" testId="orders-skeleton">
      <table className={TABLE}>
        <TableHead />
        <tbody className={BODY}>
          {Array.from({ length: 8 }, (_, index) => (
            <tr key={index} className={index < 3 ? ROW : `${ROW} max-lg:hidden`}>
              <Cell label="Order ID">
                <Skeleton className="ml-auto h-5 w-36 lg:ml-0" />
                <Skeleton className="mt-1 ml-auto h-3.5 w-28 lg:ml-0" />
              </Cell>
              <Cell label="Customer">
                <Skeleton className="ml-auto h-4 w-28 lg:ml-0" />
                <Skeleton className="mt-1.5 ml-auto h-4 w-24 lg:ml-0" />
              </Cell>
              <Cell label="Products">
                <Skeleton className="ml-auto h-4 w-40 lg:ml-0" />
              </Cell>
              <Cell label="Quantity" numeric>
                <Skeleton className="ml-auto h-4 w-6" />
              </Cell>
              <Cell label="Total (BDT)" numeric>
                <Skeleton className="ml-auto h-4 w-20" />
              </Cell>
              <Cell label="Payment">
                <Skeleton className="ml-auto h-5 w-14 lg:ml-0" />
                <Skeleton className="mt-1 ml-auto h-4 w-20 lg:ml-0" />
              </Cell>
              <Cell label="Paid (BDT)" numeric>
                <Skeleton className="ml-auto h-4 w-20" />
              </Cell>
              <Cell label="Due (BDT)" numeric>
                <Skeleton className="ml-auto h-4 w-20" />
              </Cell>
            </tr>
          ))}
        </tbody>
      </table>
    </SkeletonGroup>
  );
}

function TableHead() {
  return (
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
