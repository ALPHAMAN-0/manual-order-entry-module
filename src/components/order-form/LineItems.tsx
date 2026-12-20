import type { Dispatch, ReactNode } from "react";
import { controlClass, Field } from "@/components/ui/Field";
import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { formatBDT } from "@/lib/money";
import type { DraftAction, DraftLine, EvaluatedLine } from "@/lib/order-draft";
import type { Product } from "@/lib/types";

interface LineItemsProps {
  lines: DraftLine[];
  evaluated: EvaluatedLine[];
  products: Product[];
  dispatch: Dispatch<DraftAction>;
}

const ROW_GRID = "md:grid-cols-[minmax(0,1fr)_5.75rem_6.5rem_5.5rem_7.5rem_2.5rem] md:gap-3";
const ROW = `grid grid-cols-2 items-start gap-x-4 gap-y-3 py-4 first:pt-0 md:py-1.5 ${ROW_GRID}`;
const CELL_LABEL = "mb-1 block text-xs font-medium text-muted md:sr-only";

export function LineItems({ lines, evaluated, products, dispatch }: LineItemsProps) {
  return (
    <div>
      <ColumnTitles />
      <div className="divide-y divide-line md:divide-y-0">
        {lines.map((line, index) => {
          const result = evaluated[index];
          if (!result) return null;
          const usedElsewhere = new Set(
            lines.filter((other) => other.key !== line.key).map((other) => other.productId),
          );
          return (
            <LineRow
              key={line.key}
              number={index + 1}
              line={line}
              result={result}
              products={products}
              usedElsewhere={usedElsewhere}
              dispatch={dispatch}
            />
          );
        })}
      </div>
    </div>
  );
}

export function LineItemsSkeleton() {
  return (
    <SkeletonGroup label="Loading products…" testId="products-skeleton">
      <ColumnTitles />
      <div>
        <div className={ROW}>
          <div className="col-span-2 md:col-span-1">
            <span className={CELL_LABEL}>Product</span>
            <Skeleton className="h-10" />
          </div>
          <ReadOnlyCell label="Available stock">
            <Skeleton className="h-4 w-8" />
          </ReadOnlyCell>
          <ReadOnlyCell label="Unit price (BDT)">
            <Skeleton className="h-4 w-20" />
          </ReadOnlyCell>
          <div>
            <span className={CELL_LABEL}>Quantity</span>
            <Skeleton className="h-10" />
          </div>
          <ReadOnlyCell label="Line subtotal (BDT)">
            <Skeleton className="h-4 w-20" />
          </ReadOnlyCell>
          <Skeleton className="col-span-2 h-10 md:col-span-1" />
        </div>
      </div>
      <Skeleton className="mt-3 h-10 w-32" />
    </SkeletonGroup>
  );
}

function ColumnTitles() {
  return (
    <div
      aria-hidden
      className={`hidden pb-2 text-xs font-medium text-muted md:grid ${ROW_GRID}`}
    >
      <span>Product</span>
      <span className="text-right">Available stock</span>
      <span className="text-right">Unit price (BDT)</span>
      <span>Quantity</span>
      <span className="text-right">Subtotal (BDT)</span>
    </div>
  );
}

interface LineRowProps {
  number: number;
  line: DraftLine;
  result: EvaluatedLine;
  products: Product[];
  usedElsewhere: Set<number | null>;
  dispatch: Dispatch<DraftAction>;
}

function LineRow({ number, line, result, products, usedElsewhere, dispatch }: LineRowProps) {
  const { product, subtotal, error } = result;
  return (
    <div
      role="group"
      aria-label={`Line ${number}`}
      className={ROW}
    >
      <div className="col-span-2 md:col-span-1">
        <Field label="Product" labelClassName={CELL_LABEL}>
          {(control) => (
            <select
              {...control}
              className={controlClass}
              value={line.productId ?? ""}
              onChange={(event) =>
                dispatch({
                  type: "lineChanged",
                  key: line.key,
                  patch: { productId: event.target.value ? Number(event.target.value) : null },
                })
              }
            >
              <option value="">Choose a product</option>
              {products.map((option) => (
                <option
                  key={option.id}
                  value={option.id}
                  disabled={option.stock === 0 || usedElsewhere.has(option.id)}
                >
                  {option.title} ({stockNote(option, usedElsewhere.has(option.id))})
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>
      <ReadOnlyCell label="Available stock" testId="available-stock">
        {product ? product.stock : "–"}
      </ReadOnlyCell>
      <ReadOnlyCell label="Unit price (BDT)" testId="unit-price">
        {product ? formatBDT(product.unitPrice) : "–"}
      </ReadOnlyCell>
      <Field label="Quantity" labelClassName={CELL_LABEL} error={error}>
        {(control) => (
          <input
            {...control}
            type="number"
            inputMode="numeric"
            min={1}
            max={product?.stock}
            step={1}
            className={`${controlClass} tabular-nums`}
            value={line.quantity}
            onChange={(event) =>
              dispatch({
                type: "lineChanged",
                key: line.key,
                patch: { quantity: event.target.value },
              })
            }
          />
        )}
      </Field>
      <ReadOnlyCell label="Line subtotal (BDT)" testId="line-subtotal" strong>
        {product ? formatBDT(subtotal) : "–"}
      </ReadOnlyCell>
      <button
        type="button"
        aria-label={`Remove line ${number}`}
        onClick={() => dispatch({ type: "lineRemoved", key: line.key })}
        className="col-span-2 flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-md text-sm text-muted hover:bg-red-50 hover:text-red-700 md:col-span-1"
      >
        <svg aria-hidden viewBox="0 0 16 16" className="size-4 stroke-current" strokeWidth="1.75">
          <path d="M3.5 3.5l9 9m0-9l-9 9" strokeLinecap="round" />
        </svg>
        <span className="md:hidden">Remove</span>
      </button>
    </div>
  );
}

function stockNote(product: Product, isUsedElsewhere: boolean): string {
  if (product.stock === 0) return "out of stock";
  if (isUsedElsewhere) return "already in this order";
  return `${product.stock} in stock`;
}

interface ReadOnlyCellProps {
  label: string;
  testId?: string;
  strong?: boolean;
  children: ReactNode;
}

function ReadOnlyCell({ label, testId, strong = false, children }: ReadOnlyCellProps) {
  return (
    <div className="md:text-right">
      <span className={CELL_LABEL}>{label}</span>
      <span
        data-testid={testId}
        className={`flex min-h-10 items-center text-sm tabular-nums md:justify-end ${strong ? "font-semibold" : ""}`}
      >
        {children}
      </span>
    </div>
  );
}
