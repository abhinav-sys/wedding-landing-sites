import { cache } from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import WeddingSite from "@/components/wedding/WeddingSite";
import { preloadRoyalTempleHero } from "@/templates/royal-temple/preload-hero";
import type { Guest } from "@/lib/invite";
import { sanitizeGuestName } from "@/lib/invite/guest";
import { buildInviteMetadata } from "@/lib/seo/invite-metadata";
import {
  getGuestByToken,
  getWeddingByPreviousSlug,
  getWeddingBySlug,
  markGuestOpened,
} from "@/lib/store";
import { getOrSetWeddingCache, runInBackground } from "@/lib/wedding-cache";

const getPublishedWedding = cache(async (slug: string, bypassCache = false) => {
  return getOrSetWeddingCache(
    slug,
    async () => {
      const w = await getWeddingBySlug(slug);
      if (w) return w;
      return getWeddingByPreviousSlug(slug);
    },
    { bypassCache },
  );
});

const getCachedGuest = cache(async (weddingId: string, token: string) => {
  return getGuestByToken(weddingId, token);
});

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ to?: string; g?: string; lang?: string; preview?: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const sp = await searchParams;
  const wedding = await getPublishedWedding(slug, sp.preview === "1");
  if (!wedding) return { title: "Invitation not found" };

  let guest = null;
  if (sp.g) {
    guest = await getCachedGuest(wedding.id, sp.g);
  }
  return buildInviteMetadata(wedding, guest);
}

export default async function PublishedWeddingPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const preview = sp.preview === "1";

  const wedding = await getPublishedWedding(slug, preview);
  if (!wedding) notFound();
  if (wedding.slug !== slug) {
    const qs = new URLSearchParams();
    if (sp.to) qs.set("to", sp.to);
    if (sp.g) qs.set("g", sp.g);
    if (sp.lang) qs.set("lang", sp.lang);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    redirect(`/w/${wedding.slug}${suffix}`);
  }

  let guest: Guest = null;
  if (sp.g) {
    const record = await getCachedGuest(wedding.id, sp.g);
    if (record) {
      if (!record.openedAt) {
        runInBackground(() => markGuestOpened(record.id));
      }
      guest = {
        id: record.id,
        token: record.token,
        name: record.name,
        maxGuests: record.maxGuests,
        language: record.language,
        phone: record.phone,
      };
    }
  } else {
    const display = sanitizeGuestName(sp.to);
    if (display) {
      guest = { name: display, maxGuests: wedding.data.maxGuestsDefault || 10 };
    }
  }

  const initialLang =
    sp.lang === "hi" || sp.lang === "en"
      ? sp.lang
      : guest?.language || wedding.data.defaultLanguage || "en";

  const showWatermark = wedding.paymentStatus !== "paid" || wedding.refunded;

  if (wedding.templateId === "royal-temple") {
    preloadRoyalTempleHero();
  }

  return (
    <>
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
        guest={guest}
        initialLang={initialLang}
        preview={preview}
      />
    </>
  );
}
