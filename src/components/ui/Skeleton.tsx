import type { ReactNode } from "react";

export function Skeleton({ className = "" }: { className?: string }) {
  return <span className={`skeleton block max-w-full ${className}`} />;
}

interface SkeletonGroupProps {
  label: string;
  testId: string;
  children: ReactNode;
}

export function SkeletonGroup({ label, testId, children }: SkeletonGroupProps) {
  return (
    <div data-testid={testId}>
      <p className="sr-only">{label}</p>
      <div aria-hidden>{children}</div>
    </div>
  );
}
