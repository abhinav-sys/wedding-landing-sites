import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BadgeTone = "neutral" | "accent" | "gold" | "success" | "warning" | "danger";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-[var(--p-surface-subtle)] text-[var(--p-ink-secondary)] border-[var(--p-border)]",
  accent: "bg-[var(--p-accent-soft)] text-[var(--p-accent)] border-transparent",
  gold: "bg-[var(--p-gold-soft)] text-[#78530E] border-[rgba(201,154,59,0.3)]",
  success: "bg-[var(--p-success-soft)] text-[var(--p-success)] border-transparent",
  warning: "bg-[var(--p-warning-soft)] text-[var(--p-warning)] border-transparent",
  danger: "bg-[var(--p-danger-soft)] text-[var(--p-danger)] border-transparent",
};

export function Badge({
  tone = "neutral",
  className,
  children,
  ...props
}: HTMLAttributes<HTMLSpanElement> & {
  tone?: BadgeTone;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[var(--p-r-pill)] border px-2.5 py-0.5 text-xs font-medium",
        TONE_CLASSES[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
