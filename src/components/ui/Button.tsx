import type { ComponentProps } from "react";

const VARIANTS = {
  primary: "bg-accent text-white hover:bg-accent-strong",
  secondary: "border border-control bg-white text-ink hover:bg-canvas",
} as const;

interface ButtonProps extends ComponentProps<"button"> {
  variant?: keyof typeof VARIANTS;
}

/** For a submit button, use aria-disabled while saving: "disabled" would drop keyboard focus. */
export function Button({
  variant = "secondary",
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
