import { redirect } from "next/navigation";
import { OnboardingWizard } from "@/components/dashboard/OnboardingWizard";
import { getSession } from "@/lib/auth";
import { listedTemplatesWithPrices } from "@/lib/pricing";

export default async function DashboardNewPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard/new");

  return <OnboardingWizard templates={await listedTemplatesWithPrices()} />;
}