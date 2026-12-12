import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { WeddingEditor } from "@/components/dashboard/WeddingEditor";
import { getSession } from "@/lib/auth";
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
      <Link
        href="/dashboard"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[var(--p-muted)] transition hover:text-[var(--p-ink)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to overview
      </Link>
      <div className="mt-4">
        <WeddingEditor wedding={wedding} suggestedReferralCode={suggestedReferralCode} />
      </div>
    </div>
  );
}
