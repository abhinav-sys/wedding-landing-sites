import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--p-r-lg)] border border-dashed border-[var(--p-border-strong)] bg-[var(--p-surface)] px-6 py-12 text-center",
        className,
      )}
    >
      {icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--p-surface-subtle)] text-[var(--p-accent)]">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-semibold text-[var(--p-ink)]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[var(--p-muted)]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
