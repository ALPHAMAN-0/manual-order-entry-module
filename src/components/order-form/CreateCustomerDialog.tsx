"use client";

import { useEffect, useId, useRef, useState, type SyntheticEvent } from "react";
import { ApiError, apiPost, errorMessage } from "@/client/api";
import { Button } from "@/components/ui/Button";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { controlClass, Field } from "@/components/ui/Field";
import type { Customer } from "@/lib/types";

interface CreateCustomerDialogProps {
  onCreated: (customer: Customer) => void;
  onClose: () => void;
}

const EMPTY = { name: "", phone: "", address: "" };

/**
 * Has its own state and its own <form>, and must be rendered outside the order form.
 * Nothing in here can change or submit the order.
 */
export function CreateCustomerDialog({ onCreated, onClose }: CreateCustomerDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [values, setValues] = useState(EMPTY);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  function change(field: keyof typeof EMPTY, value: string): void {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function save(event: SyntheticEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    setFieldErrors({});
    setFormError(null);
    try {
      onCreated(await apiPost<Customer>("/api/customers", values));
      dialogRef.current?.close();
    } catch (error) {
      const fields = error instanceof ApiError ? error.body.fields : undefined;
      if (fields) setFieldErrors(fields);
      else setFormError(errorMessage(error));
      setIsSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        // Escape cannot undo a save that has already been sent.
        if (isSaving) event.preventDefault();
      }}
      onClose={onClose}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-lg border border-line bg-white p-0 text-ink shadow-xl backdrop:bg-ink/50"
    >
      <form onSubmit={save} noValidate className="space-y-4 p-5">
        <h2 id={titleId} className="text-lg font-semibold">
          Create new customer
        </h2>
        {formError ? <ErrorAlert>{formError}</ErrorAlert> : null}
        <Field label="Name" error={fieldErrors.name}>
          {(control) => (
            <input
              {...control}
              required
              autoComplete="off"
              className={controlClass}
              value={values.name}
              onChange={(event) => change("name", event.target.value)}
            />
          )}
        </Field>
        <Field label="Phone number" error={fieldErrors.phone}>
          {(control) => (
            <input
              {...control}
              required
              type="tel"
              autoComplete="off"
              placeholder="01XXXXXXXXX"
              className={controlClass}
              value={values.phone}
              onChange={(event) => change("phone", event.target.value)}
            />
          )}
        </Field>
        <Field label="Delivery address" error={fieldErrors.address}>
          {(control) => (
            <textarea
              {...control}
              required
              rows={3}
              className={controlClass}
              value={values.address}
              onChange={(event) => change("address", event.target.value)}
            />
          )}
        </Field>
        <div className="flex justify-end gap-2 pt-1">
          <Button disabled={isSaving} onClick={() => dialogRef.current?.close()}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" aria-disabled={isSaving}>
            {isSaving ? "Saving…" : "Save customer"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
