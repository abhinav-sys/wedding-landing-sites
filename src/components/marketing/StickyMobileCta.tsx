import { Button } from "@/components/ui";

export function StickyMobileCta({ href, label }: { href: string; label: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t border-[var(--p-border)] bg-[var(--p-surface)]/95 px-4 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
      <Button href="/demo/royal-temple" variant="secondary" size="md" className="flex-1">
        Live preview
      </Button>
      <Button href={href} variant="primary" size="md" className="flex-[1.35]">
        {label}
      </Button>
    </div>
  );
}
