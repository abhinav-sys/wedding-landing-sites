import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ReferralDesk } from "@/components/dashboard/ReferralDesk";
import { getSession } from "@/lib/auth";
import { appUrl } from "@/lib/http";
import { canUseReferrals } from "@/lib/referral-access";
import { referralDashboard } from "@/lib/store";

export default async function ReferralsPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard/referrals");
  if (!(await canUseReferrals(session.id))) redirect("/dashboard");

  const stats = await referralDashboard(session.id);
  if (!stats) redirect("/dashboard");
  const link = appUrl(`/?ref=${stats.code}`);

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[var(--p-muted)] transition hover:text-[var(--p-ink)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to overview
      </Link>
      <div>
        <p className="product-eyebrow">Referrals</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[var(--p-ink)]">
          Share Kalash, earn on each paid site
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--p-muted)]">{stats.phaseDescription}</p>
      </div>
      <ReferralDesk stats={stats} link={link} />
    </div>
  );
}
