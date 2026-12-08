import Link from "next/link";
import { getSession } from "@/lib/auth";
import { Button } from "@/components/ui";

export async function SiteHeader({
  solid = false,
  variant = "marketing",
}: {
  solid?: boolean;
  variant?: "marketing" | "console";
}) {
  void variant;
  const session = await getSession();

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition ${
        solid
          ? "border-[var(--p-border)] bg-[var(--p-surface)]/95"
          : "border-[var(--p-border)] bg-[var(--p-bg)]/85"
      }`}
    >
      <div className="product-container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-[var(--p-accent)] text-sm font-semibold text-white"
            aria-hidden
          >
            K
          </span>
          <span className="font-serif text-xl font-semibold tracking-tight text-[var(--p-ink)]">
            Kalash
          </span>
          <span
            className="hidden h-1.5 w-1.5 rounded-full bg-[var(--p-gold)] sm:inline-block"
            aria-hidden
          />
        </Link>

        <nav className="flex items-center gap-2 sm:gap-5" aria-label="Main navigation">
          <Link
            href="/templates"
            className="hidden text-sm font-medium text-[var(--p-muted)] transition hover:text-[var(--p-ink)] sm:inline-block"
          >
            Templates
          </Link>
          <Link
            href="/#how-it-works"
            className="hidden text-sm font-medium text-[var(--p-muted)] transition hover:text-[var(--p-ink)] md:inline-block"
          >
            How it works
          </Link>
          <Link
            href="/#pricing"
            className="hidden text-sm font-medium text-[var(--p-muted)] transition hover:text-[var(--p-ink)] sm:inline-block"
          >
            Pricing
          </Link>

          {session ? (
            <div className="flex items-center gap-2">
              <Button href="/dashboard" variant="secondary" size="sm">
                Dashboard
              </Button>
              {session.role === "admin" && (
                <Button href="/admin" variant="ghost" size="sm" className="hidden sm:inline-flex">
                  Admin
                </Button>
              )}
              <form action="/api/auth/logout" method="post">
                <Button type="submit" variant="primary" size="sm">
                  Sign out
                </Button>
              </form>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button href="/login" variant="ghost" size="sm">
                Sign in
              </Button>
              <Button href="/login?template=royal-temple" variant="primary" size="sm">
                Create invite
              </Button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
