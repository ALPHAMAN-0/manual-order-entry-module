import { useId, type ReactNode } from "react";

export const controlClass =
  "block min-h-10 w-full rounded-md border border-control bg-white px-3 py-2 text-base text-ink placeholder:text-muted read-only:border-line read-only:bg-canvas aria-invalid:border-red-700 sm:text-sm";

interface ControlProps {
  id: string;
  "aria-invalid": true | undefined;
  "aria-describedby": string | undefined;
}

interface FieldProps {
  label: string;
  error?: string | null;
  labelClassName?: string;
  /** Receives the ids that connect the control to its label and error message. */
  children: (control: ControlProps) => ReactNode;
}

export function Field({
  label,
  error,
  labelClassName = "mb-1 block text-sm font-medium",
  children,
}: FieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className={labelClassName}>
        {label}
      </label>
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? errorId : undefined,
      })}
      {error ? (
        <p id={errorId} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
