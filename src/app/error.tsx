"use client";

import { Button } from "@/components/ui";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="product-shell flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="product-eyebrow">Something went wrong</p>
      <h1 className="product-display-section mt-3">We hit an unexpected error</h1>
      <p className="mt-3 max-w-md text-sm text-[var(--p-muted)]">
        The page could not be shown. Try again, and if it keeps happening, reach out on WhatsApp.
      </p>
      <div className="mt-6">
        <Button type="button" variant="primary" size="md" onClick={() => reset()}>
          Try again
        </Button>
      </div>
    </div>
  );
}
