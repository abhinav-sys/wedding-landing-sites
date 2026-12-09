"use client";

import "./royal-temple.css";

import dynamic from "next/dynamic";
import { SceneStage } from "@/components/cinematic/SceneStage";
import { THEMES } from "@/lib/themes";
import type { TemplateModule } from "@/templates/types";
import { TEMPLATE_META_SYNC } from "@/templates/registry";
import type { TemplateRenderProps } from "@/templates/generic/GenericTemplate";
import { registerRoyalTempleMessages } from "@/templates/royal-temple/messages";
import { Loader } from "@/templates/royal-temple/sections/Loader";
import { HeroChrome } from "@/templates/royal-temple/sections/HeroChrome";

const AmbientRise = dynamic(
  () => import("@/components/effects/AmbientRise").then((m) => m.AmbientRise),
  { ssr: false },
);
const Seam = dynamic(() =>
  import("@/templates/royal-temple/sections/Seam").then((m) => m.Seam),
);
const StorySection = dynamic(() =>
  import("@/templates/royal-temple/sections/StorySection").then((m) => m.StorySection),
);
const EventsSection = dynamic(() =>
  import("@/templates/royal-temple/sections/EventsSection").then((m) => m.EventsSection),
);
const CountdownSection = dynamic(() =>
  import("@/templates/royal-temple/sections/CountdownSection").then((m) => m.CountdownSection),
);
const GallerySection = dynamic(() =>
  import("@/templates/royal-temple/sections/GallerySection").then((m) => m.GallerySection),
);
const FamilySection = dynamic(() =>
  import("@/templates/royal-temple/sections/FamilySection").then((m) => m.FamilySection),
);
const DressSection = dynamic(() =>
  import("@/templates/royal-temple/sections/DressSection").then((m) => m.DressSection),
);
const RsvpSection = dynamic(() =>
  import("@/templates/royal-temple/sections/RsvpSection").then((m) => m.RsvpSection),
);
const ShagunBlock = dynamic(() =>
  import("@/templates/royal-temple/sections/ShagunSection").then((m) => m.ShagunBlock),
);
const VenueSection = dynamic(() =>
  import("@/templates/royal-temple/sections/VenueSection").then((m) => m.VenueSection),
);
const FooterSection = dynamic(() =>
  import("@/templates/royal-temple/sections/FooterSection").then((m) => m.FooterSection),
);

export const id = "royal-temple" as const;
export const meta = TEMPLATE_META_SYNC["royal-temple"];

export function registerMessages() {
  registerRoyalTempleMessages();
}

export function Render({
  wedding,
  data: dataProp,
  templateId: templateProp,
  showWatermark = false,
  preview: _preview = false,
  slug,
}: TemplateRenderProps) {
  void _preview;
  const data = dataProp || wedding?.data;
  const templateId = templateProp || wedding?.templateId || "royal-temple";
  const theme = THEMES[templateId];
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

  return (
    <Loader>
      <div
        data-template="royal-temple"
        className="theme-royal-temple relative min-h-screen overflow-x-hidden"
        style={{ background: "var(--kt-cream)", color: theme.brown }}
      >
        <div className="rt-paper-grain" aria-hidden />
        <HeroChrome />
        <AmbientRise />

        {watermark && (
          <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center">
            <p className="rotate-[-28deg] select-none text-center text-3xl font-semibold uppercase tracking-[0.25em] opacity-[0.14] sm:text-5xl">
              Preview — pay ₹999 to publish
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
          <Seam scallop />
          <StorySection />
          <EventsSection />
          <CountdownSection />
          <GallerySection />
          <FamilySection />
          <DressSection />
          <RsvpSection />
          <ShagunBlock />
          <VenueSection />
          <FooterSection />
        </SceneStage>
      </div>
    </Loader>
  );
}

const mod: TemplateModule = { id, meta, Render, registerMessages };
export default mod;
