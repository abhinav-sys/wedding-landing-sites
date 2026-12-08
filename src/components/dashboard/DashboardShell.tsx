"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { SessionUser } from "@/lib/auth";

function navFromPath(pathname: string): "overview" | "referrals" | "new" {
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

function NavLink({
  href,
  label,
  active,
  className,
}: {
  href: string;
  label: string;
  active: boolean;
  className: string;
}) {
  return (
    <Link href={href} className={className} data-active={active}>
      {label}
    </Link>
  );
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

  return (
    <div className="dash-app">
      <aside className="dash-side" aria-label="Dashboard navigation">
        <Link href="/" className="flex flex-col gap-0.5">
          <span className="font-kt-display text-2xl font-semibold text-kt-gold-light">Kalash</span>
          <span className="font-kt-hindi text-sm text-kt-gold-light/80">कलश</span>
        </Link>

        <nav className="flex flex-col gap-1">
          <NavLink
            href="/dashboard"
            label="Overview"
            active={active === "overview"}
            className="dash-side-link"
          />
          <NavLink
            href="/dashboard/new"
            label="New invite"
            active={active === "new"}
            className="dash-side-link"
          />
          <Link href="/templates" className="dash-side-link">
            Templates
          </Link>
          {referralsEligible && (
            <NavLink
              href="/dashboard/referrals"
              label="Refer & earn"
              active={active === "referrals"}
              className="dash-side-link"
            />
          )}
          {session.role === "admin" && (
            <Link href="/admin" className="dash-side-link">
              Admin
            </Link>
          )}
        </nav>

        <div className="mt-auto flex items-center gap-3 border-t border-kt-gold-light/20 pt-4 text-sm text-kt-on-dark/85">
          <span
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-kt-gold-light/50 bg-kt-maroon text-xs font-semibold text-kt-gold-light"
            aria-hidden
          >
            {initials(session)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium">{displayName}</p>
            <form action="/api/auth/logout" method="post">
              <button type="submit" className="text-xs text-kt-gold-light/80 hover:text-kt-gold-light">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="dash-topm lg:hidden">
          <Link href="/dashboard" className="font-kt-display text-xl font-semibold text-kt-maroon-deep">
            Kalash
          </Link>
          <form action="/api/auth/logout" method="post">
            <button type="submit" className="dash-btn-ghost !min-h-9 !px-3 !text-xs">
              Sign out
            </button>
          </form>
        </div>

        <main className="dash-main">{children}</main>
      </div>

      <nav className="dash-tabbar lg:hidden" aria-label="Mobile dashboard tabs">
        <Link href="/dashboard" data-active={active === "overview"}>
          <span aria-hidden>⌂</span>
          Home
        </Link>
        <Link href="/dashboard/new" data-active={active === "new"}>
          <span aria-hidden>+</span>
          New
        </Link>
        {referralsEligible && (
          <Link href="/dashboard/referrals" data-active={active === "referrals"}>
            <span aria-hidden>₹</span>
            Refer
          </Link>
        )}
        <Link href="/templates">
          <span aria-hidden>◫</span>
          Themes
        </Link>
      </nav>
    </div>
  );
}