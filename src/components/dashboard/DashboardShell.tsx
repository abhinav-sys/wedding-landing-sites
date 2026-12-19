"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  Gift,
  Home,
  LayoutTemplate,
  LogOut,
  PlusCircle,
  Shield,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

function navFromPath(pathname: string): "overview" | "referrals" | "new" | "admin" {
  if (pathname.startsWith("/admin")) return "admin";
  if (pathname.startsWith("/dashboard/referrals")) return "referrals";
  if (pathname.startsWith("/dashboard/new")) return "new";
  return "overview";
}

function initials(session: SessionUser) {
  const name = session.name?.trim() || session.email.split("@")[0] || "?";
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

export function DashboardShell({
  session,
  referralsEligible,
  children,
}: {
  session: SessionUser;
  referralsEligible: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const active = navFromPath(pathname);
  const displayName = session.name || session.email.split("@")[0];

  const navItems = [
    { href: "/dashboard", label: "Overview", key: "overview", icon: Home },
    { href: "/dashboard/new", label: "New invite", key: "new", icon: PlusCircle },
    { href: "/templates", label: "Template", key: "templates", icon: LayoutTemplate },
    ...(referralsEligible
      ? [{ href: "/dashboard/referrals", label: "Refer & earn", key: "referrals", icon: Gift }]
      : []),
    ...(session.role === "admin"
      ? [{ href: "/admin", label: "Admin", key: "admin", icon: Shield }]
      : []),
  ];

  return (
    <div className="product-shell flex min-h-screen flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside
        className="hidden w-64 shrink-0 flex-col border-r border-[var(--p-border)] bg-[var(--p-surface)] px-4 py-6 lg:flex"
        aria-label="Dashboard navigation"
      >
        <Link href="/" className="mb-8 flex items-center gap-2.5 px-2">
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-[var(--p-accent)] text-sm font-semibold text-white"
            aria-hidden
          >
            K
          </span>
          <span className="font-serif text-xl font-semibold tracking-tight text-[var(--p-ink)]">
            Kalash
          </span>
        </Link>

        <nav className="flex flex-1 flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.key === active;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-[var(--p-r-sm)] px-3 py-2.5 text-sm font-medium transition",
                  isActive
                    ? "bg-[var(--p-accent-soft)] text-[var(--p-accent)]"
                    : "text-[var(--p-muted)] hover:bg-[var(--p-surface-subtle)] hover:text-[var(--p-ink)]",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto flex items-center gap-3 border-t border-[var(--p-border)] pt-4">
          <span
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--p-surface-subtle)] text-xs font-semibold text-[var(--p-accent)]"
            aria-hidden
          >
            {initials(session)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-[var(--p-ink)]">{displayName}</p>
            <form action="/api/auth/logout" method="post">
              <button
                type="submit"
                className="inline-flex items-center gap-1 text-xs text-[var(--p-muted)] hover:text-[var(--p-ink)]"
              >
                <LogOut className="h-3 w-3" aria-hidden />
                Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--p-border)] bg-[var(--p-surface)]/95 px-4 backdrop-blur-md lg:hidden">
          <Link href="/dashboard" className="flex min-h-[44px] items-center gap-2">
            <span
              className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] bg-[var(--p-accent)] text-xs font-semibold text-white"
              aria-hidden
            >
              K
            </span>
            <span className="font-serif text-lg font-semibold text-[var(--p-ink)]">Kalash</span>
          </Link>
          <div className="flex items-center gap-2">
            {session.role === "admin" && (
              <Link
                href="/admin"
                className={cn(
                  "inline-flex min-h-[36px] items-center gap-1.5 rounded-[var(--p-r-sm)] border px-2.5 py-1 text-xs font-medium transition",
                  active === "admin"
                    ? "border-[var(--p-accent)] bg-[var(--p-accent-soft)] text-[var(--p-accent)]"
                    : "border-[var(--p-border-strong)] bg-[var(--p-surface)] text-[var(--p-ink)]",
                )}
              >
                <Shield className="h-3.5 w-3.5" aria-hidden />
                Admin
              </Link>
            )}
            <form action="/api/auth/logout" method="post">
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--p-r-sm)] border border-[var(--p-border-strong)] px-3 py-1.5 text-xs font-medium text-[var(--p-ink)]"
              >
                Sign out
              </button>
            </form>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-12">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-[var(--p-border)] bg-[var(--p-surface)]/95 px-2 py-2 backdrop-blur-md lg:hidden"
        aria-label="Mobile dashboard navigation"
      >
        <Link
          href="/dashboard"
          className={cn(
            "flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[11px] font-medium",
            active === "overview" ? "text-[var(--p-accent)]" : "text-[var(--p-muted)]",
          )}
        >
          <Home className="h-4 w-4" aria-hidden />
          <span>Home</span>
        </Link>
        <Link
          href="/dashboard/new"
          className={cn(
            "flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[11px] font-medium",
            active === "new" ? "text-[var(--p-accent)]" : "text-[var(--p-muted)]",
          )}
        >
          <PlusCircle className="h-4 w-4" aria-hidden />
          <span>New</span>
        </Link>
        {referralsEligible && (
          <Link
            href="/dashboard/referrals"
            className={cn(
              "flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[11px] font-medium",
              active === "referrals" ? "text-[var(--p-accent)]" : "text-[var(--p-muted)]",
            )}
          >
            <Gift className="h-4 w-4" aria-hidden />
            <span>Refer</span>
          </Link>
        )}
        {session.role === "admin" && (
          <Link
            href="/admin"
            className={cn(
              "flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[11px] font-medium",
              active === "admin" ? "text-[var(--p-accent)]" : "text-[var(--p-muted)]",
            )}
          >
            <Shield className="h-4 w-4" aria-hidden />
            <span>Admin</span>
          </Link>
        )}
      </nav>
    </div>
  );
}
