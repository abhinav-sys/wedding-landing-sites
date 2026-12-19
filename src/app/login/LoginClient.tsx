"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { Lock, Mail, Sparkles } from "lucide-react";
import { Button, Card, Input, Toast } from "@/components/ui";

function LoginForm({ showDemoLogin }: { showDemoLogin: boolean }) {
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
    <div className="product-shell flex min-h-screen flex-col justify-between bg-[var(--p-bg)] px-4 py-8 sm:px-6">
      {/* Top minimal header */}
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-[var(--p-accent)] text-sm font-semibold text-white"
            aria-hidden
          >
            K
          </span>
          <span className="font-serif text-xl font-semibold tracking-tight text-[var(--p-ink)]">
            Kalash
          </span>
        </Link>
        <Button href="/demo/royal-temple" variant="ghost" size="sm">
          Preview demo
        </Button>
      </header>

      {/* Centered auth card + small invite preview */}
      <main className="mx-auto my-8 w-full max-w-md">
        <Card variant="elevated" padding="lg">
          {/* Small invite preview strip */}
          <div className="mb-6 flex items-center gap-3.5 rounded-[var(--p-r-md)] border border-[var(--p-border)] bg-[var(--p-surface-subtle)] p-3">
            <div className="h-14 w-11 shrink-0 overflow-hidden rounded-[8px] border border-[var(--p-border)] bg-[#FFF6E5]">
              <Image
                src="/marketing/rt-poster-1.webp"
                alt="Royal Temple invite preview"
                width={88}
                height={112}
                unoptimized
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1 text-xs font-medium text-[var(--p-accent)]">
                <Sparkles className="h-3 w-3 text-[var(--p-gold)]" aria-hidden />
                Royal Temple
              </p>
              <p className="truncate text-sm font-semibold text-[var(--p-ink)]">
                Build &amp; edit free · from ₹299 (GST included) to publish
              </p>
            </div>
          </div>

          <h1 className="font-serif text-2xl font-semibold tracking-tight text-[var(--p-ink)] sm:text-3xl">
            Sign in to Kalash
          </h1>
          <p className="mt-1.5 max-w-[40ch] text-sm text-[var(--p-muted)]">
            No password needed — sign in with Google or a magic link.
          </p>

          {error && (
            <div className="mt-4">
              <Toast
                tone="error"
                message={
                  error === "invalid_token"
                    ? "That magic link is invalid or expired."
                    : error === "exchange_failed"
                      ? "Google sign-in session expired or could not be verified. Please try again."
                      : error === "no_email"
                        ? "Your Google account did not share an email address. Please try another account."
                        : error === "google_failed" || error === "google"
                          ? "Google sign-in failed, please try again."
                          : error === "google_unconfigured"
                            ? "Google sign-in needs Supabase Auth to be configured."
                            : "Sign-in link problem. Please try again."
                }
              />
            </div>
          )}

          <div className="mt-6 space-y-4">
            {/* Native GET — Next <Link> prefetch would start PKCE early and break OAuth. */}
            <form action="/api/auth/google" method="get">
              <Button type="submit" variant="secondary" size="lg" fullWidth>
                Continue with Google
              </Button>
            </form>

            <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-[var(--p-subtle)]">
              <span className="h-px flex-1 bg-[var(--p-border)]" />
              or
              <span className="h-px flex-1 bg-[var(--p-border)]" />
            </div>

            <form onSubmit={onMagicLink} className="space-y-3">
              <Input
                label="Email address"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@family.com"
                autoComplete="email"
              />
              <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
                <Mail className="h-4 w-4" aria-hidden />
                {loading ? "Sending link…" : "Email me a sign-in link"}
              </Button>
            </form>

            {magicUrl && (
              <a
                href={magicUrl}
                className="block break-all rounded-[var(--p-r-sm)] border border-[var(--p-border-strong)] bg-[var(--p-surface-subtle)] px-3.5 py-2.5 text-xs font-medium text-[var(--p-accent)] hover:underline"
              >
                {magicUrl}
              </a>
            )}

            {showDemoLogin && (
              <Button
                type="button"
                variant="ghost"
                size="md"
                fullWidth
                loading={demoLoading}
                onClick={onDemo}
              >
                {demoLoading ? "Entering demo…" : "Continue with demo account"}
              </Button>
            )}

            {status && <Toast tone="info" message={status} />}
          </div>

          <div className="mt-6 flex items-start gap-2.5 rounded-[var(--p-r-sm)] bg-[var(--p-surface-subtle)] p-3 text-xs text-[var(--p-muted)]">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--p-accent)]" aria-hidden />
            <span>Private and secure. We never share your email or guest details.</span>
          </div>
        </Card>

        <p className="mt-5 text-center text-xs text-[var(--p-muted)]">
          By continuing you agree to our{" "}
          <Link href="/terms" className="underline hover:text-[var(--p-ink)]">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline hover:text-[var(--p-ink)]">
            Privacy Policy
          </Link>
          .
        </p>
      </main>

      <footer className="text-center text-xs text-[var(--p-subtle)]">
        © {new Date().getFullYear()} Kalash · Made in India
      </footer>
    </div>
  );
}

export function LoginClient({ showDemoLogin }: { showDemoLogin: boolean }) {
  return (
    <Suspense
      fallback={
        <div className="product-shell flex min-h-screen items-center justify-center text-sm text-[var(--p-muted)]">
          Loading…
        </div>
      }
    >
      <LoginForm showDemoLogin={showDemoLogin} />
    </Suspense>
  );
}
