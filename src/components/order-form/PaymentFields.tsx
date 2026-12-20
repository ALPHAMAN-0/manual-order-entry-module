import type { Dispatch } from "react";
import { controlClass, Field } from "@/components/ui/Field";
import { PAYMENT_METHOD_LABELS, PAYMENT_MODE_LABELS } from "@/lib/labels";
import type { DraftAction, EvaluatedDraft, OrderDraft } from "@/lib/order-draft";
import { PAYMENT_METHODS, PAYMENT_STATUSES, type PaymentMethod } from "@/lib/types";

interface PaymentFieldsProps {
  draft: OrderDraft;
  evaluated: EvaluatedDraft;
  showErrors: boolean;
  dispatch: Dispatch<DraftAction>;
}

export function PaymentFields({ draft, evaluated, showErrors, dispatch }: PaymentFieldsProps) {
  const isPartial = draft.paymentStatus === "PARTIAL";
  const shouldShowError = isPartial && evaluated.total > 0 && (showErrors || draft.paidAmount !== "");

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <fieldset className="sm:col-span-2">
        <legend className="mb-1 text-sm font-medium">Payment status</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {PAYMENT_STATUSES.map((status) => (
            <label
              key={status}
              className="flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-control px-3 py-2 text-sm has-checked:border-accent has-checked:bg-blue-50 has-checked:font-medium"
            >
              <input
                type="radio"
                name="paymentStatus"
                className="accent-accent"
                checked={draft.paymentStatus === status}
                onChange={() => dispatch({ type: "paymentChanged", patch: { paymentStatus: status } })}
              />
              {PAYMENT_MODE_LABELS[status]}
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Settlement account / payment method">
        {(control) => (
          <select
            {...control}
            className={controlClass}
            value={draft.paymentMethod}
            onChange={(event) =>
              dispatch({
                type: "paymentChanged",
                // The options below are exactly the PaymentMethod values.
                patch: { paymentMethod: event.target.value as PaymentMethod },
              })
            }
          >
            {PAYMENT_METHODS.map((method) => (
              <option key={method} value={method}>
                {PAYMENT_METHOD_LABELS[method]}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field
        label="Paid amount (BDT)"
        error={shouldShowError ? evaluated.paymentError : null}
      >
        {(control) => (
          <input
            {...control}
            inputMode="decimal"
            autoComplete="off"
            readOnly={!isPartial}
            placeholder={isPartial ? "0.00" : undefined}
            className={`${controlClass} tabular-nums read-only:border-line read-only:bg-canvas`}
            value={isPartial ? draft.paidAmount : evaluated.paid.toFixed(2)}
            onChange={(event) =>
              dispatch({ type: "paymentChanged", patch: { paidAmount: event.target.value } })
            }
          />
        )}
      </Field>
    </div>
  );
}
