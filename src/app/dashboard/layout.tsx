import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import "@/styles/dashboard-console.css";
import { getSession } from "@/lib/auth";
import { canUseReferrals } from "@/lib/referral-access";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  const referralsEligible = session ? await canUseReferrals(session.id) : false;

  if (!session) {
    return <>{children}</>;
  }

  return (
    <DashboardShell session={session} referralsEligible={referralsEligible}>
      {children}
    </DashboardShell>
  );
}