"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const template = params.get("template");
  const error = params.get("error");

  const [email, setEmail] = useState("");
  const [magicUrl, setMagicUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  async function onMagicLink(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    setMagicUrl(null);
    try {
      const res = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      if (data.magicUrl) {
        setMagicUrl(data.magicUrl);
        setStatus("Local demo mode — use the magic link below.");
      } else {
        setStatus(data.message || "Check your email for a sign-in link.");
      }
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function onDemo() {
    setDemoLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Demo login failed");
      router.push(template ? `/dashboard?template=${template}` : "/dashboard");
      router.refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Demo login failed");
      setDemoLoading(false);
    }
  }

  return (
    <div className="kalash-shell flex min-h-screen flex-col">
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-5 py-16">
        <Link href="/" className="mb-10 inline-flex flex-col self-start">
          <span className="brand-mark text-sm">Kalash</span>
          <span className="brand-script text-3xl leading-none">कलश</span>
        </Link>

        <h1 className="font-playfair text-4xl text-ivory">Welcome back</h1>
        <p className="mt-3 text-sm text-gold-soft/75">
          Sign in with a magic link, or continue instantly with the demo account.
        </p>

        {error && (
          <p className="mt-4 border border-red-400/30 bg-red-950/30 px-4 py-3 text-sm text-red-200">
            {error === "invalid_token"
              ? "That magic link is invalid or expired."
              : error === "google_unconfigured"
                ? "Google sign-in needs Supabase Auth to be configured."
                : "Sign-in link problem. Please try again."}
          </p>
        )}

        <form onSubmit={onMagicLink} className="mt-8 space-y-4">
          <label className="block text-xs uppercase tracking-[0.2em] text-gold">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@family.com"
              className="mt-2 w-full border border-gold/25 bg-forest-deep/80 px-4 py-3 text-sm text-ivory outline-none placeholder:text-gold-soft/40 focus:border-gold"
            />
          </label>
          <button type="submit" disabled={loading} className="btn-ghost w-full">
            {loading ? "Sending…" : "Email me a magic link"}
          </button>
        </form>

        {magicUrl && (
          <a
            href={magicUrl}
            className="mt-4 block break-all border border-gold/30 bg-gold/10 px-4 py-3 text-sm text-gold-soft underline-offset-2 hover:underline"
          >
            {magicUrl}
          </a>
        )}

        <a href="/api/auth/google" className="btn-ghost mt-4 w-full text-center">
          Continue with Google
        </a>

        <div className="my-8 flex items-center gap-4 text-xs uppercase tracking-[0.2em] text-gold/50">
          <span className="h-px flex-1 bg-gold/20" />
          or
          <span className="h-px flex-1 bg-gold/20" />
        </div>

        <button
          type="button"
          onClick={onDemo}
          disabled={demoLoading}
          className="btn-gold w-full !py-4 text-base"
        >
          {demoLoading ? "Entering…" : "Continue with demo"}
        </button>

        {status && (
          <p className="mt-6 text-center text-sm text-gold-soft/80">{status}</p>
        )}

        <p className="mt-10 text-center text-xs text-gold-soft/50">
          Admin? Sign in with your admin email via magic link after seeding.
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="kalash-shell flex min-h-screen items-center justify-center text-gold-soft">
          Loading…
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
