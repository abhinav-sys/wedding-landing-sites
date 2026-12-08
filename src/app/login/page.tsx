"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import "@/styles/dashboard-console.css";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const template = params.get("template");
  const next = params.get("next");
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
        headers: { "content-type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Demo login failed");
      const dest = next || (template ? `/dashboard?template=${template}` : "/dashboard");
      router.push(dest);
      router.refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Demo login failed");
      setDemoLoading(false);
    }
  }

  return (
    <div className="dash-app grid min-h-screen bg-kt-cream lg:grid-cols-[1.1fr_0.9fr]">
      <section className="relative flex min-h-[280px] items-end overflow-hidden rounded-b-kt-lg bg-gradient-to-br from-kt-maroon-deep via-kt-maroon to-kt-crimson p-6 text-kt-on-dark lg:min-h-screen lg:rounded-none lg:p-14">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background:
              "url(/templates/royal-temple/scenes/s4-garden-pavilion-m-1080w.webp) center 60% / cover",
          }}
          aria-hidden
        />
        <div className="relative z-[1]">
          <p className="dash-eyebrow !text-kt-gold-light">Welcome to Kalash</p>
          <h1 className="mt-3 max-w-xs font-kt-display text-4xl font-semibold leading-tight text-kt-on-dark lg:text-5xl">
            Every great wedding begins with an invitation.
          </h1>
          <p className="mt-4 hidden max-w-md text-sm text-kt-on-dark/85 lg:block">
            Sign in to design, preview and publish your animated invite. Your drafts are saved
            automatically.
          </p>
        </div>
      </section>

      <section className="flex items-center justify-center px-5 py-12 lg:px-10">
        <div className="w-full max-w-[420px]">
          <Link href="/" className="mb-7 inline-flex items-baseline gap-2">
            <span className="font-kt-display text-2xl font-semibold text-kt-maroon-deep">Kalash</span>
            <span className="font-kt-hindi text-sm text-kt-gold-text">कलश</span>
          </Link>

          <h2 className="font-kt-display text-4xl font-semibold text-kt-maroon-deep">
            Sign in or create an account
          </h2>
          <p className="mt-2 text-sm text-kt-muted">No password needed — we&apos;ll email you a secure link.</p>

          {error && (
            <p className="mt-4 rounded-kt-md border border-kt-crimson/30 bg-kt-blush px-4 py-3 text-sm text-kt-crimson">
              {error === "invalid_token"
                ? "That magic link is invalid or expired."
                : error === "google_unconfigured"
                  ? "Google sign-in needs Supabase Auth to be configured."
                  : "Sign-in link problem. Please try again."}
            </p>
          )}

          <a
            href="/api/auth/google"
            className="mt-6 flex h-[52px] w-full items-center justify-center gap-2 rounded-[14px] border border-kt-ink/15 bg-white text-sm font-semibold text-kt-ink"
          >
            Continue with Google
          </a>

          <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-kt-muted">
            <span className="h-px flex-1 bg-kt-gold/30" />
            or
            <span className="h-px flex-1 bg-kt-gold/30" />
          </div>

          <form onSubmit={onMagicLink} className="space-y-3">
            <label className="block text-xs font-kt-label uppercase tracking-[0.24em] text-kt-gold-text">
              Email address
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@family.com"
                className="dash-input mt-2"
              />
            </label>
            <button type="submit" disabled={loading} className="dash-btn-primary w-full !h-[52px]">
              {loading ? "Sending…" : "Email me a sign-in link"}
            </button>
          </form>

          {magicUrl && (
            <a
              href={magicUrl}
              className="mt-4 block break-all rounded-kt-md border border-kt-gold/40 bg-kt-peach/40 px-4 py-3 text-sm text-kt-maroon underline-offset-2 hover:underline"
            >
              {magicUrl}
            </a>
          )}

          <button
            type="button"
            onClick={onDemo}
            disabled={demoLoading}
            className="dash-btn-ghost mt-4 w-full !h-[52px]"
          >
            {demoLoading ? "Entering…" : "Continue with demo"}
          </button>

          {status && <p className="mt-5 text-center text-sm text-kt-muted">{status}</p>}

          <div className="dash-card mt-6 flex items-start gap-3 rounded-2xl p-4">
            <span className="text-kt-gold-text" aria-hidden>
              🔒
            </span>
            <p className="text-sm text-kt-muted">
              Private and secure. We never share your email or your guests&apos; details.
            </p>
          </div>

          <p className="mt-6 text-center text-xs text-kt-muted">
            By continuing you agree to our{" "}
            <Link href="/terms" className="underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-kt-cream text-kt-muted">
          Loading…
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}