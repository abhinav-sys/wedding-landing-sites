import Link from "next/link";
import { getSession } from "@/lib/auth";

export async function SiteHeader({ solid = false }: { solid?: boolean }) {
  const session = await getSession();

  return (
    <header
      className={`mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8 ${
        solid ? "border-b border-gold/15" : ""
      }`}
    >
      <Link href="/" className="group flex flex-col">
        <span className="brand-mark text-sm transition group-hover:text-gold-bright">
          Kalash
        </span>
        <span className="brand-script text-2xl leading-none">कलश</span>
      </Link>
      <nav className="flex items-center gap-3 text-sm text-gold-soft/90 sm:gap-5">
        <Link href="/templates" className="hidden hover:text-gold sm:inline">
          Templates
        </Link>
        <Link href="/#pricing" className="hidden hover:text-gold sm:inline">
          Pricing
        </Link>
        {session ? (
          <>
            <Link href="/dashboard" className="btn-ghost !px-4 !py-2 text-xs sm:text-sm">
              Dashboard
            </Link>
            <Link href="/dashboard/referrals" className="hidden hover:text-gold sm:inline">
              Referrals
            </Link>
            {session.role === "admin" && (
              <Link href="/admin" className="hidden text-gold-soft hover:text-gold sm:inline">
                Admin
              </Link>
            )}
            <form action="/api/auth/logout" method="post">
              <button type="submit" className="btn-gold !px-4 !py-2 text-xs sm:text-sm">
                Sign out
              </button>
            </form>
          </>
        ) : (
          <>
            <Link href="/login" className="btn-ghost !px-4 !py-2 text-xs sm:text-sm">
              Sign in
            </Link>
            <Link href="/login" className="btn-gold !px-4 !py-2 text-xs sm:text-sm">
              Create yours
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
