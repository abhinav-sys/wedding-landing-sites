import Link from "next/link";

export function StickyMobileCta({ href, label }: { href: string; label: string }) {
  return (
    <div className="mkt-sticky-cta">
      <Link href="/demo/royal-temple" className="mkt-btn mkt-btn-ghost flex-1 !text-sm">
        Live preview
      </Link>
      <Link href={href} className="mkt-btn mkt-btn-gold flex-[1.4] !text-sm">
        {label}
      </Link>
    </div>
  );
}