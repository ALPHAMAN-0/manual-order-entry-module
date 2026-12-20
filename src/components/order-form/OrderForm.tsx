"use client";

import Link from "next/link";
import { useReducer, useState, type Dispatch, type SyntheticEvent } from "react";
import { apiPost, errorMessage } from "@/client/api";
import { useApi } from "@/client/use-api";
import { Button } from "@/components/ui/Button";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { Panel } from "@/components/ui/Panel";
import { createDraft, draftReducer, evaluateDraft, type DraftAction } from "@/lib/order-draft";
import type { OrderSummary, Product } from "@/lib/types";
import { CreateCustomerDialog } from "./CreateCustomerDialog";
import { CustomerPicker } from "./CustomerPicker";
import { LineItems, LineItemsSkeleton } from "./LineItems";
import { OrderTotals } from "./OrderTotals";
import { PaymentFields } from "./PaymentFields";

export function OrderForm() {
  const products = useApi<Product[]>("/api/products");
  const [draft, dispatch] = useReducer(draftReducer, undefined, createDraft);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [hasTriedToSave, setHasTriedToSave] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedOrder, setSavedOrder] = useState<OrderSummary | null>(null);

  const evaluated = evaluateDraft(draft, products.data ?? []);

  const edit: Dispatch<DraftAction> = (action) => {
    if (!isSaving) dispatch(action);
  };

  async function save(event: SyntheticEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isSaving) return;
    setSaveError(null);
    setSavedOrder(null);
    setHasTriedToSave(true);
    if (!evaluated.payload) return;

    setIsSaving(true);
    try {
      setSavedOrder(await apiPost<OrderSummary>("/api/orders", evaluated.payload));
      setHasTriedToSave(false);
      dispatch({ type: "reset" });
      window.scrollTo({ top: 0 });
    } catch (error) {
      setSaveError(errorMessage(error));
    } finally {
      setIsSaving(false);
      products.reload();
    }
  }

  return (
    <>
      <div role="status">
        {savedOrder ? (
          <p className="mb-5 rounded-md border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900">
            Order <strong>{savedOrder.orderCode}</strong> for {savedOrder.customer.name} is saved.{" "}
            <Link href="/orders" className="font-medium underline">
              View all orders
            </Link>
          </p>
        ) : null}
      </div>

      <form
        onSubmit={save}
        noValidate
        className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]"
      >
        <div aria-busy={isSaving} className={`space-y-5 ${isSaving ? "opacity-60" : ""}`}>
          <Panel
            title="Customer"
            action={
              <Button aria-disabled={isSaving} onClick={() => setIsDialogOpen(!isSaving)}>
                + Create New Customer
              </Button>
            }
          >
            <CustomerPicker
              customer={draft.customer}
              onSelect={(customer) => edit({ type: "customerSelected", customer })}
            />
          </Panel>

          <Panel title="Products">
            {products.error ? (
              <div className="mb-4">
                <ErrorAlert onRetry={products.reload}>{products.error}</ErrorAlert>
              </div>
            ) : null}
            {products.data ? (
              <>
                <LineItems
                  lines={draft.lines}
                  evaluated={evaluated.lines}
                  products={products.data}
                  dispatch={edit}
                />
                <Button className="mt-3" onClick={() => edit({ type: "lineAdded" })}>
                  Add product
                </Button>
              </>
            ) : null}
            {products.isLoading && !products.data ? <LineItemsSkeleton /> : null}
          </Panel>

          <Panel title="Payment">
            <PaymentFields
              draft={draft}
              evaluated={evaluated}
              showErrors={hasTriedToSave}
              dispatch={edit}
            />
          </Panel>
        </div>

        <div className="space-y-4 lg:sticky lg:top-6">
          <OrderTotals evaluated={evaluated} isSaving={isSaving} />
          {saveError ? <ErrorAlert>{saveError}</ErrorAlert> : null}
          {hasTriedToSave && evaluated.problems.length > 0 ? (
            <ErrorAlert>
              <p className="font-medium">Before you can save this order:</p>
              <ul className="mt-1 list-disc pl-5">
                {evaluated.problems.map((problem) => (
                  <li key={problem}>{problem}</li>
                ))}
              </ul>
            </ErrorAlert>
          ) : null}
        </div>
      </form>

      {isDialogOpen ? (
        <CreateCustomerDialog
          onCreated={(customer) => dispatch({ type: "customerSelected", customer })}
          onClose={() => setIsDialogOpen(false)}
        />
      ) : null}
    </>
  );
}
