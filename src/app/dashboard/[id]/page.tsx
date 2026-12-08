import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { WeddingEditor } from "@/components/dashboard/WeddingEditor";
import { SiteHeader } from "@/components/marketing/SiteHeader";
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
    <div className="kalash-shell min-h-screen">
      <SiteHeader variant="console" />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Link href="/dashboard" className="text-xs tracking-wide text-gold-soft/70 hover:text-gold">
          ← Back to dashboard
        </Link>
        <div className="mt-4">
          <WeddingEditor wedding={wedding} suggestedReferralCode={suggestedReferralCode} />
        </div>
      </main>
    </div>
  );
}
