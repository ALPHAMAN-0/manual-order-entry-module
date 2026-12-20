import type { ReactNode } from "react";
import { Button } from "./Button";

interface ErrorAlertProps {
  children: ReactNode;
  onRetry?: () => void;
}

export function ErrorAlert({ children, onRetry }: ErrorAlertProps) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
    >
      <div>{children}</div>
      {onRetry ? <Button onClick={onRetry}>Try again</Button> : null}
    </div>
  );
}
