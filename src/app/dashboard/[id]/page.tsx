import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Shield } from "lucide-react";
import { WeddingEditor } from "@/components/dashboard/WeddingEditor";
import { getSession } from "@/lib/auth";
import { storefront } from "@/lib/pricing";
import { readReferralCookie } from "@/lib/referral-cookie";
import { getWeddingById } from "@/lib/store";

export default async function WeddingEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard");
  const { id } = await params;
  const [wedding, suggestedReferralCode] = await Promise.all([
    getWeddingById(id),
    readReferralCookie(),
  ]);
  if (!wedding) notFound();
  if (wedding.userId !== session.id && session.role !== "admin") {
    redirect("/dashboard");
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[var(--p-muted)] transition hover:text-[var(--p-ink)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to overview
        </Link>
        {session.role === "admin" && (
          <Link
            href="/admin"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--p-r-sm)] border border-[var(--p-border-strong)] bg-[var(--p-surface)] px-3 py-1.5 text-xs font-medium text-[var(--p-accent)] transition hover:bg-[var(--p-accent-soft)]"
          >
            <Shield className="h-3.5 w-3.5" aria-hidden />
            Admin Console
          </Link>
        )}
      </div>
      <div className="mt-4">
        <WeddingEditor templates={(await storefront()).templates} wedding={wedding} suggestedReferralCode={suggestedReferralCode} />
      </div>
    </div>
  );
}
