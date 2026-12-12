import type { SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  hint?: string;
  error?: string;
};

export function Select({
  label,
  hint,
  error,
  id,
  className,
  children,
  ...props
}: SelectProps) {
  const selectId = id || (label ? `select-${label.toLowerCase().replace(/\W+/g, "-")}` : undefined);

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-sm font-medium text-[var(--p-ink)]"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          className={cn(
            "h-11 w-full appearance-none rounded-[var(--p-r-sm)] border border-[var(--p-border-strong)] bg-[var(--p-surface)] pl-3.5 pr-9 text-base sm:text-sm text-[var(--p-ink)] transition focus:border-[var(--p-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--p-accent-soft)] disabled:cursor-not-allowed disabled:bg-[var(--p-surface-subtle)]",
            error && "border-[var(--p-danger)]",
            className,
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--p-muted)]"
          aria-hidden
        />
      </div>
      {error ? (
        <p className="text-xs text-[var(--p-danger)]">{error}</p>
      ) : hint ? (
        <p className="text-xs text-[var(--p-muted)]">{hint}</p>
      ) : null}
    </div>
  );
}
