import type { Metadata } from "next";
import { notFound } from "next/navigation";
import WeddingSite from "@/components/wedding/WeddingSite";
import { getWeddingBySlug } from "@/lib/store";
import { formatWeddingDate } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const wedding = await getWeddingBySlug(slug);
  if (!wedding) return { title: "Invitation not found" };

  const title = `${wedding.data.groomName} & ${wedding.data.brideName} Wedding`;
  const description = `${formatWeddingDate(wedding.data.weddingDate)}${
    wedding.data.venueName ? ` · ${wedding.data.venueName}` : ""
  }`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: wedding.data.heroPhotoUrl
        ? [{ url: wedding.data.heroPhotoUrl }]
        : undefined,
    },
  };
}

export default async function PublishedWeddingPage({ params }: Props) {
  const { slug } = await params;
  const wedding = await getWeddingBySlug(slug);
  if (!wedding) notFound();

  // Allow draft preview via direct slug for owners in unpaid state with watermark.
  // Unpublished + unpaid still renders with watermark for share-before-pay flows.
  const showWatermark = wedding.paymentStatus !== "paid" || wedding.refunded;

  return (
    <WeddingSite
      wedding={{
        id: wedding.id,
        templateId: wedding.templateId,
        data: wedding.data,
        slug: wedding.slug,
        paymentStatus: wedding.paymentStatus,
        published: wedding.published,
      }}
      showWatermark={showWatermark}
    />
  );

}
