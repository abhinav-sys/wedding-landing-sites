import type { MetadataRoute } from "next";
import { storefront } from "@/lib/pricing";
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
      // A couple's page is listed only if they chose to let search engines index it.
      .filter((wedding) => wedding.published && wedding.paymentStatus === "paid" && !wedding.refunded)
      .filter((wedding) => wedding.data.privacy?.noindex === false)
      .map((wedding) => ({
        url: appUrl(`/w/${wedding.slug}`),
        lastModified: new Date(wedding.updatedAt),
      }));
  } catch {
    weddingPaths = [];
  }
  return [
    ...staticPaths.map((path) => ({ url: appUrl(path), lastModified: now })),
    ...(await storefront()).templates.map((t) => ({ url: appUrl(`/demo/${t.id}`), lastModified: now })),
    ...weddingPaths,
  ];
}
