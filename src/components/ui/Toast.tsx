"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastTone = "info" | "success" | "error";

const TONE_MAP: Record<ToastTone, string> = {
  info: "border-[var(--p-border-strong)] bg-[var(--p-surface)] text-[var(--p-ink)]",
  success: "border-emerald-200 bg-emerald-50 text-emerald-900",
  error: "border-red-200 bg-red-50 text-red-900",
};

export function Toast({
  tone = "info",
  message,
  onDismiss,
  className,
}: {
  tone?: ToastTone;
  message: string;
  onDismiss?: () => void;
  className?: string;
}) {
  const Icon =
    tone === "success" ? CheckCircle2 : tone === "error" ? AlertCircle : Info;

  return (
    <div
      role="status"
      className={cn(
        "flex items-center gap-2.5 rounded-[var(--p-r-sm)] border px-3.5 py-2.5 text-sm shadow-[var(--p-shadow-sm)]",
        TONE_MAP[tone],
        className,
      )}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden />
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss"
          className="rounded p-0.5 opacity-70 hover:opacity-100"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
