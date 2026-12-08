import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import WeddingSite from "@/components/wedding/WeddingSite";
import type { Guest } from "@/lib/invite";
import { sanitizeGuestName } from "@/lib/invite/guest";
import { buildInviteMetadata } from "@/lib/seo/invite-metadata";
import {
  getGuestByToken,
  getWeddingByPreviousSlug,
  getWeddingBySlug,
  markGuestOpened,
} from "@/lib/store";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ to?: string; g?: string; lang?: string; preview?: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const sp = await searchParams;
  let wedding = await getWeddingBySlug(slug);
  if (!wedding) {
    const previous = await getWeddingByPreviousSlug(slug);
    if (previous) wedding = previous;
  }
  if (!wedding) return { title: "Invitation not found" };

  let guest = null;
  if (sp.g) {
    guest = await getGuestByToken(wedding.id, sp.g);
  }
  return buildInviteMetadata(wedding, guest);
}

export default async function PublishedWeddingPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;

  const current = await getWeddingBySlug(slug);
  if (!current) {
    const previous = await getWeddingByPreviousSlug(slug);
    if (previous) {
      const qs = new URLSearchParams();
      if (sp.to) qs.set("to", sp.to);
      if (sp.g) qs.set("g", sp.g);
      if (sp.lang) qs.set("lang", sp.lang);
      const suffix = qs.toString() ? `?${qs.toString()}` : "";
      redirect(`/w/${previous.slug}${suffix}`);
    }
    notFound();
  }
  const wedding = current;

  let guest: Guest = null;
  if (sp.g) {
    const record = await getGuestByToken(wedding.id, sp.g);
    if (record) {
      await markGuestOpened(record.id);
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
  const preview = sp.preview === "1";

  return (
    <>
      {wedding.templateId === "royal-temple" && (
        <>
          <link
            rel="preload"
            as="image"
            href="/templates/royal-temple/scenes/s1-sky-m-640w.avif"
            imageSrcSet="/templates/royal-temple/scenes/s1-sky-m-640w.avif 640w"
            imageSizes="390px"
            media="(max-width: 1200px)"
          />
          <link
            rel="preload"
            as="image"
            href="/templates/royal-temple/layers/s1-temple-540w.avif"
            imageSrcSet="/templates/royal-temple/layers/s1-temple-540w.avif 540w"
            imageSizes="400px"
            media="(max-width: 1200px)"
          />
          <link
            rel="preload"
            as="image"
            href="/templates/royal-temple/scenes/s1-sky-2560w.avif"
            imageSrcSet="/templates/royal-temple/scenes/s1-sky-1080w.avif 1080w, /templates/royal-temple/scenes/s1-sky-2560w.avif 2560w"
            imageSizes="100vw"
            media="(min-width: 1201px)"
          />
          <link
            rel="preload"
            as="image"
            href="/templates/royal-temple/layers/s1-temple-1100w.avif"
            imageSrcSet="/templates/royal-temple/layers/s1-temple-820w.avif 820w, /templates/royal-temple/layers/s1-temple-1100w.avif 1100w"
            imageSizes="42vw"
            media="(min-width: 1201px)"
          />
        </>
      )}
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
