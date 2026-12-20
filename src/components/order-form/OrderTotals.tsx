import { Button } from "@/components/ui/Button";
import { formatBDT } from "@/lib/money";
import type { EvaluatedDraft } from "@/lib/order-draft";

interface OrderTotalsProps {
  evaluated: EvaluatedDraft;
  isSaving: boolean;
}

export function OrderTotals({ evaluated, isSaving }: OrderTotalsProps) {
  return (
    <section
      aria-label="Order summary"
      className="rounded-lg border border-line bg-white p-5 lg:sticky lg:top-6"
    >
      <dl className="space-y-3 text-sm tabular-nums">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Total quantity</dt>
          <dd>{evaluated.totalQuantity}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Paid</dt>
          <dd>{formatBDT(evaluated.paid)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Due</dt>
          <dd data-testid="due-amount">{formatBDT(evaluated.due)}</dd>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-line pt-3">
          <dt className="font-medium">Order total (BDT)</dt>
          <dd data-testid="order-total" className="text-xl font-semibold">
            {formatBDT(evaluated.total)}
          </dd>
        </div>
      </dl>
      <Button type="submit" variant="primary" aria-disabled={isSaving} className="mt-5 w-full">
        {isSaving ? "Saving…" : "Save order"}
      </Button>
    </section>
  );
}
