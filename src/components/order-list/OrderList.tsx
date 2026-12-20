"use client";

import Link from "next/link";
import { useState } from "react";
import { useApi } from "@/client/use-api";
import { Button } from "@/components/ui/Button";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { controlClass, Field } from "@/components/ui/Field";
import { PAYMENT_STATUS_LABELS } from "@/lib/labels";
import { PAYMENT_STATUSES, type OrderSummary } from "@/lib/types";
import { OrderTable, OrderTableSkeleton } from "./OrderTable";

const TYPING_DELAY = 200;

const ALL_ORDERS = { search: "", paymentStatus: "", page: 1 };

export function OrderList() {
  const [filter, setFilter] = useState(ALL_ORDERS);
  const [delay, setDelay] = useState(0);
  const { search, paymentStatus, page } = filter;

  const query = new URLSearchParams({ search, paymentStatus, page: String(page) });
  const { data: orders, meta, error, isLoading, reload } = useApi<OrderSummary[]>(
    `/api/orders?${query}`,
    delay,
  );
  const isFiltered = search.trim() !== "" || paymentStatus !== "";
  const pageCount = meta ? Math.max(1, Math.ceil(meta.total / meta.pageSize)) : 1;
  const showSkeleton = isLoading && (!orders || (orders.length === 0 && !isFiltered));

  function changeFilter(patch: Partial<typeof ALL_ORDERS>, wait = 0): void {
    setFilter((current) => ({ ...current, page: 1, ...patch }));
    setDelay(wait);
  }

  return (
    <div className="rounded-lg border border-line bg-white">
      <div className="grid gap-3 border-b border-line p-4 sm:grid-cols-[minmax(0,1fr)_12rem] sm:px-5">
        <Field label="Search orders">
          {(control) => (
            <input
              {...control}
              type="search"
              maxLength={100}
              placeholder="Order ID, customer name or phone number"
              className={controlClass}
              value={search}
              onChange={(event) => changeFilter({ search: event.target.value }, TYPING_DELAY)}
            />
          )}
        </Field>
        <Field label="Payment status">
          {(control) => (
            <select
              {...control}
              className={controlClass}
              value={paymentStatus}
              onChange={(event) => changeFilter({ paymentStatus: event.target.value })}
            >
              <option value="">All</option>
              {PAYMENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {PAYMENT_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>

      {error ? (
        <div className="p-5">
          <ErrorAlert onRetry={reload}>{error}</ErrorAlert>
        </div>
      ) : null}
      {showSkeleton ? <OrderTableSkeleton /> : null}
      {orders && !error && !showSkeleton ? (
        <div aria-busy={isLoading} className={isLoading ? "opacity-60" : undefined}>
          {orders.length > 0 ? (
            <OrderTable orders={orders} />
          ) : (
            <p className="p-5 text-sm text-muted">
              {isFiltered ? (
                "No orders match this search and filter."
              ) : (
                <>
                  No orders yet.{" "}
                  <Link href="/" className="font-medium text-accent underline">
                    Create the first order
                  </Link>
                </>
              )}
            </p>
          )}
        </div>
      ) : null}

      {meta && meta.total > 0 && !error ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm sm:px-5">
          <p aria-live="polite" className="text-muted">
            {meta.total} {meta.total === 1 ? "order" : "orders"}, page {meta.page} of {pageCount}
          </p>
          {pageCount > 1 ? (
            <div className="flex gap-2">
              <Button disabled={page <= 1} onClick={() => changeFilter({ page: page - 1 })}>
                Previous
              </Button>
              <Button disabled={page >= pageCount} onClick={() => changeFilter({ page: page + 1 })}>
                Next
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
