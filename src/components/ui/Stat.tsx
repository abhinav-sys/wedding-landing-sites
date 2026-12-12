import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Stat({
  label,
  value,
  hint,
  icon,
  className,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[var(--p-r-md)] border border-[var(--p-border)] bg-[var(--p-surface)] p-5 shadow-[var(--p-shadow-xs)]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-[var(--p-muted)]">{label}</p>
        {icon && <span className="text-[var(--p-muted)]">{icon}</span>}
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-[var(--p-ink)] tabular-nums sm:text-3xl">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-[var(--p-muted)]">{hint}</p>}
    </div>
  );
}
