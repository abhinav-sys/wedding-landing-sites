import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const FIELD_BASE =
  "w-full rounded-[var(--p-r-sm)] border border-[var(--p-border-strong)] bg-[var(--p-surface)] px-3.5 text-base sm:text-sm text-[var(--p-ink)] placeholder:text-[var(--p-subtle)] transition focus:border-[var(--p-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--p-accent-soft)] disabled:cursor-not-allowed disabled:bg-[var(--p-surface-subtle)] disabled:opacity-70";

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  hint?: string;
  error?: string;
};

export function Input({
  label,
  hint,
  error,
  id,
  className,
  ...props
}: InputProps) {
  const inputId = id || (label ? `input-${label.toLowerCase().replace(/\W+/g, "-")}` : undefined);

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-[var(--p-ink)]"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={cn(
          FIELD_BASE,
          "h-11",
          error && "border-[var(--p-danger)] focus:border-[var(--p-danger)] focus:ring-[var(--p-danger-soft)]",
          className,
        )}
        {...props}
      />
      {error ? (
        <p className="text-xs text-[var(--p-danger)]">{error}</p>
      ) : hint ? (
        <p className="text-xs text-[var(--p-muted)]">{hint}</p>
      ) : null}
    </div>
  );
}

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  hint?: string;
  error?: string;
};

export function Textarea({
  label,
  hint,
  error,
  id,
  className,
  rows = 3,
  ...props
}: TextareaProps) {
  const inputId = id || (label ? `textarea-${label.toLowerCase().replace(/\W+/g, "-")}` : undefined);

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-[var(--p-ink)]"
        >
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        rows={rows}
        className={cn(
          FIELD_BASE,
          "py-2.5 leading-relaxed",
          error && "border-[var(--p-danger)] focus:border-[var(--p-danger)] focus:ring-[var(--p-danger-soft)]",
          className,
        )}
        {...props}
      />
      {error ? (
        <p className="text-xs text-[var(--p-danger)]">{error}</p>
      ) : hint ? (
        <p className="text-xs text-[var(--p-muted)]">{hint}</p>
      ) : null}
    </div>
  );
}
