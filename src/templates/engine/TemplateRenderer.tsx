"use client";

import dynamic from "next/dynamic";
import type { CSSProperties } from "react";
import { SceneStage } from "@/components/cinematic/SceneStage";
import { THEMES } from "@/lib/themes";
import { PRICE_INR } from "@/lib/utils";
import type { TemplateConfig } from "@/templates/engine/schema";
import type { TemplateRenderProps } from "@/templates/generic/GenericTemplate";
import { Envelope } from "@/templates/royal-temple/opening/Envelope";
import { HeroChrome } from "@/templates/royal-temple/sections/HeroChrome";

const AmbientRise = dynamic(
  () => import("@/components/effects/AmbientRise").then((m) => m.AmbientRise),
  { ssr: false },
);
const Seam = dynamic(
  () => import("@/templates/royal-temple/sections/Seam").then((m) => m.Seam),
);
const StorySection = dynamic(
  () => import("@/templates/royal-temple/sections/StorySection").then((m) => m.StorySection),
);
const EventsSection = dynamic(
  () => import("@/templates/royal-temple/sections/EventsSection").then((m) => m.EventsSection),
);
const CountdownSection = dynamic(
  () =>
    import("@/templates/royal-temple/sections/CountdownSection").then(
      (m) => m.CountdownSection,
    ),
);
const GallerySection = dynamic(
  () => import("@/templates/royal-temple/sections/GallerySection").then((m) => m.GallerySection),
);
const FamilySection = dynamic(
  () => import("@/templates/royal-temple/sections/FamilySection").then((m) => m.FamilySection),
);
const DressSection = dynamic(
  () => import("@/templates/royal-temple/sections/DressSection").then((m) => m.DressSection),
);
const RsvpSection = dynamic(
  () => import("@/templates/royal-temple/sections/RsvpSection").then((m) => m.RsvpSection),
);
const ShagunBlock = dynamic(
  () => import("@/templates/royal-temple/sections/ShagunSection").then((m) => m.ShagunBlock),
);
const VenueSection = dynamic(
  () => import("@/templates/royal-temple/sections/VenueSection").then((m) => m.VenueSection),
);
const FooterSection = dynamic(
  () => import("@/templates/royal-temple/sections/FooterSection").then((m) => m.FooterSection),
);

type SectionKey = TemplateConfig["sections"][number]["id"];

function renderSection(id: SectionKey) {
  switch (id) {
    case "story":
      return (
        <>
          <Seam scallop />
          <StorySection />
        </>
      );
    case "events":
      return <EventsSection />;
    case "countdown":
      return <CountdownSection />;
    case "gallery":
      return <GallerySection />;
    case "family":
      return <FamilySection />;
    case "dress":
      return <DressSection />;
    case "rsvp":
      return <RsvpSection />;
    case "shagun":
      return <ShagunBlock />;
    case "venue":
      return <VenueSection />;
    case "footer":
      return <FooterSection />;
    default:
      return null;
  }
}

/**
 * Shared invite template engine driven cleanly by a validated `TemplateConfig`.
 * Keeps opening, audio cues, scene stage, and sections uniform across themes.
 */
export function TemplateRenderer({
  config,
  wedding,
  data: dataProp,
  templateId: templateProp,
  showWatermark = false,
  preview: _preview = false,
  slug,
}: TemplateRenderProps & { config: TemplateConfig }) {
  void _preview;
  const data = dataProp || wedding?.data;
  const templateId = templateProp || wedding?.templateId || "royal-temple";
  const theme = THEMES[templateId] ?? THEMES["royal-temple"];
  const liveSlug = slug || wedding?.slug;
  const watermark =
    showWatermark || (wedding ? wedding.paymentStatus !== "paid" : false);

  if (!data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#FFF6E5] p-8 text-[#2B1418]">
        <p>Wedding content unavailable.</p>
      </div>
    );
  }

  const tokenStyle = {
    background: `var(--kt-cream, ${config.tokens.colors.bg})`,
    color: theme.brown || config.tokens.colors.ink,
    "--kt-token-accent": config.tokens.colors.accent,
    "--kt-token-gold": config.tokens.colors.gold,
  } as CSSProperties;

  return (
    <div
      data-template={config.meta.id}
      className={`theme-${config.meta.id} relative min-h-screen overflow-x-hidden`}
      style={tokenStyle}
    >
      <Envelope opening={config.opening}>
        <div className="rt-paper-grain" aria-hidden />
        <HeroChrome />
        <AmbientRise />

        {watermark && (
          <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center">
            <p className="rotate-[-28deg] select-none text-center text-3xl font-semibold uppercase tracking-[0.25em] opacity-[0.14] sm:text-5xl">
              Preview — pay ₹{PRICE_INR} to publish
            </p>
          </div>
        )}

        {/* Opening garlands: gutters only, behind all content (z-0). */}
        <div
          className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[100svh] overflow-hidden"
          aria-hidden
        >
          <div className="rt-garland rt-garland--left" />
          <div className="rt-garland rt-garland--right" />
        </div>

        <SceneStage templateId={templateId} wedding={data} slug={liveSlug}>
          {config.sections
            .filter((s) => s.enabled)
            .map((s) => (
              <div key={s.id}>{renderSection(s.id)}</div>
            ))}
        </SceneStage>
      </Envelope>
    </div>
  );
}
