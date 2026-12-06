"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="kalash-shell flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="brand-mark text-sm">Kalash</p>
      <h1 className="mt-4 font-playfair text-4xl text-ivory">Something went wrong</h1>
      <p className="mt-3 max-w-md text-sm text-gold-soft/75">
        The page could not be shown. Try again, and if it keeps happening, check the server logs.
      </p>
      <button type="button" className="btn-gold mt-8" onClick={() => reset()}>
        Try again
      </button>
    </div>
  );
}
