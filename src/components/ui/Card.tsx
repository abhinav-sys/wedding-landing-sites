import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type CardVariant = "default" | "subtle" | "elevated";

const CARD_VARIANTS: Record<CardVariant, string> = {
  default:
    "bg-[var(--p-surface)] border border-[var(--p-border)] shadow-[var(--p-shadow-sm)]",
  subtle:
    "bg-[var(--p-surface-subtle)] border border-[var(--p-border)]",
  elevated:
    "bg-[var(--p-surface)] border border-[var(--p-border)] shadow-[var(--p-shadow-md)]",
};

export function Card({
  variant = "default",
  padding = "md",
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  variant?: CardVariant;
  padding?: "none" | "sm" | "md" | "lg";
  children: ReactNode;
}) {
  const padClass =
    padding === "none"
      ? ""
      : padding === "sm"
        ? "p-4"
        : padding === "lg"
          ? "p-6 sm:p-8"
          : "p-5 sm:p-6";

  return (
    <div
      className={cn("rounded-[var(--p-r-md)]", CARD_VARIANTS[variant], padClass, className)}
      {...props}
    >
      {children}
    </div>
  );
}
