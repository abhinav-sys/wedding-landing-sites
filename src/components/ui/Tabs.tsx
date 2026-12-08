"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type TabItem<T extends string = string> = {
  id: T;
  label: string;
  count?: number | string;
  icon?: ReactNode;
};

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  className,
}: {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex flex-wrap items-center gap-1 rounded-[var(--p-r-md)] border border-[var(--p-border)] bg-[var(--p-surface-subtle)] p-1",
        className,
      )}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-[var(--p-r-sm)] px-3.5 py-2 text-sm font-medium transition",
              active
                ? "bg-[var(--p-surface)] text-[var(--p-ink)] shadow-[var(--p-shadow-xs)]"
                : "text-[var(--p-muted)] hover:text-[var(--p-ink)]",
            )}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.count !== undefined && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-xs tabular-nums",
                  active
                    ? "bg-[var(--p-accent-soft)] text-[var(--p-accent)]"
                    : "bg-black/5 text-[var(--p-muted)]",
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
