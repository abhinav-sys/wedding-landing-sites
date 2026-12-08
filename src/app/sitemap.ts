import type { MetadataRoute } from "next";
import { TEMPLATE_IDS } from "@/lib/schema";
import { listWeddings } from "@/lib/store";
import { appUrl } from "@/lib/http";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticPaths = [
    "/",
    "/templates",
    "/login",
    "/about",
    "/contact",
    "/terms",
    "/privacy",
    "/refunds",
  ];
  let weddingPaths: MetadataRoute.Sitemap = [];
  try {
    const weddings = await listWeddings();
    weddingPaths = weddings
      .filter((wedding) => wedding.published && wedding.paymentStatus === "paid" && !wedding.refunded)
      .map((wedding) => ({
        url: appUrl(`/w/${wedding.slug}`),
        lastModified: new Date(wedding.updatedAt),
      }));
  } catch {
    weddingPaths = [];
  }
  return [
    ...staticPaths.map((path) => ({ url: appUrl(path), lastModified: now })),
    ...TEMPLATE_IDS.map((id) => ({ url: appUrl(`/demo/${id}`), lastModified: now })),
    ...weddingPaths,
  ];
}
