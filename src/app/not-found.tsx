import Link from "next/link";

export default function NotFound() {
  return (
    <div className="kalash-shell flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="brand-mark text-sm">Kalash</p>
      <h1 className="mt-4 font-playfair text-4xl text-ivory">This page is not on the invitation</h1>
      <p className="mt-3 max-w-md text-sm text-gold-soft/75">
        The link may be mistyped, or the wedding site has not been published yet.
      </p>
      <Link href="/" className="btn-gold mt-8">
        Back home
      </Link>
    </div>
  );
}
