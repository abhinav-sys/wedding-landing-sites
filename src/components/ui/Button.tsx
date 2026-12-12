import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--p-accent)] text-[var(--p-accent-ink)] border border-transparent shadow-[var(--p-shadow-xs)] hover:bg-[var(--p-accent-hover)] focus-visible:outline-[var(--p-accent)]",
  secondary:
    "bg-[var(--p-surface)] text-[var(--p-ink)] border border-[var(--p-border-strong)] shadow-[var(--p-shadow-xs)] hover:bg-[var(--p-surface-subtle)] focus-visible:outline-[var(--p-ink)]",
  ghost:
    "bg-transparent text-[var(--p-ink-secondary)] border border-transparent hover:bg-[var(--p-surface-subtle)] hover:text-[var(--p-ink)] focus-visible:outline-[var(--p-ink)]",
  danger:
    "bg-[var(--p-danger)] text-white border border-transparent shadow-[var(--p-shadow-xs)] hover:opacity-90 focus-visible:outline-[var(--p-danger)]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-[44px] min-w-[44px] px-3.5 text-sm rounded-[var(--p-r-sm)] gap-1.5",
  md: "h-11 px-5 text-sm rounded-[var(--p-r-sm)] gap-2",
  lg: "h-12 px-6 text-base rounded-[var(--p-r-sm)] gap-2",
};

const BASE_CLASSES =
  "inline-flex items-center justify-center leading-none font-medium whitespace-nowrap transition duration-150 ease-out active:scale-[0.985] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

type SharedProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  children: ReactNode;
  className?: string;
};

type ButtonAsButton = SharedProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type ButtonAsLink = SharedProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
    href: string;
    external?: boolean;
  };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export function Button(props: ButtonProps) {
  const {
    variant = "primary",
    size = "md",
    fullWidth = false,
    loading = false,
    className,
    children,
    ...rest
  } = props;

  const classes = cn(
    BASE_CLASSES,
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth && "w-full",
    className,
  );

  if ("href" in rest && rest.href !== undefined) {
    const { href, external, ...linkRest } = rest as ButtonAsLink;
    if (external) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={classes}
          {...linkRest}
        >
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} {...linkRest}>
        {children}
      </Link>
    );
  }

  const { disabled, type = "button", ...btnRest } = rest as ButtonAsButton;
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={classes}
      {...btnRest}
    >
      {loading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden
        />
      )}
      {children}
    </button>
  );
}
