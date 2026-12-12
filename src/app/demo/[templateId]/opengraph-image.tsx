import { DEMO_COUPLE } from "@/lib/demo-data";
import { renderWeddingOgCard } from "@/lib/seo/og-card";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function DemoOpenGraphImage() {
  return renderWeddingOgCard({
    groomName: DEMO_COUPLE.groomName,
    brideName: DEMO_COUPLE.brideName,
    weddingDate: DEMO_COUPLE.weddingDate,
    venueName: DEMO_COUPLE.venueName,
  });
}
