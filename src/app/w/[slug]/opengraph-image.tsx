import { DEMO_COUPLE } from "@/lib/demo-data";
import { renderWeddingOgCard } from "@/lib/seo/og-card";
import { getWeddingByPreviousSlug, getWeddingBySlug } from "@/lib/store";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function WeddingOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const wedding =
    (await getWeddingBySlug(slug)) || (await getWeddingByPreviousSlug(slug));
  const data = wedding?.data || DEMO_COUPLE;

  return renderWeddingOgCard({
    groomName: data.groomName,
    brideName: data.brideName,
    weddingDate: data.weddingDate,
    venueName: data.venueName,
  });
}
