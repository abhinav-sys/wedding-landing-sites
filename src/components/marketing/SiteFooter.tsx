import Link from "next/link";
import { whatsappLink } from "@/lib/utils";

export function SiteFooter() {
  const wa =
    process.env.NEXT_PUBLIC_WHATSAPP || "919999999999";

  return (
    <footer className="border-t border-gold/15 bg-forest-deep/80">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-12 sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div>
          <p className="brand-mark text-sm">Kalash</p>
          <p className="brand-script mt-1 text-3xl">कलश</p>
          <p className="mt-3 max-w-sm text-sm text-gold-soft/70">
            Premium Indian wedding invitation websites — crafted for families who
            want elegance without the hassle.
          </p>
        </div>
        <div className="flex flex-col gap-3 text-sm text-gold-soft/80">
          <Link href="/templates" className="hover:text-gold">
            Templates
          </Link>
          <Link href="/login" className="hover:text-gold">
            Dashboard
          </Link>
          <a
            href={whatsappLink(wa, "Hi Kalash! I want a wedding invitation site.")}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-gold"
          >
            WhatsApp us
          </a>
        </div>
      </div>
      <div className="border-t border-gold/10 px-5 py-4 text-center text-xs text-gold-soft/50">
        © {new Date().getFullYear()} Kalash · Made with care in India
      </div>
    </footer>
  );
}
