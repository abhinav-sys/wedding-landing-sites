"use client";

import "./royal-temple.css";

import { SceneStage } from "@/components/cinematic/SceneStage";
import { AmbientRise } from "@/components/effects/AmbientRise";
import { THEMES } from "@/lib/themes";
import type { TemplateModule } from "@/templates/types";
import { TEMPLATE_META_SYNC } from "@/templates/registry";
import type { TemplateRenderProps } from "@/templates/generic/GenericTemplate";
import { registerRoyalTempleMessages } from "@/templates/royal-temple/messages";
import { Loader } from "@/templates/royal-temple/sections/Loader";
import { HeroChrome } from "@/templates/royal-temple/sections/HeroChrome";
import { Seam } from "@/templates/royal-temple/sections/Seam";
import { StorySection } from "@/templates/royal-temple/sections/StorySection";
import { EventsSection } from "@/templates/royal-temple/sections/EventsSection";
import { CountdownSection } from "@/templates/royal-temple/sections/CountdownSection";
import { GallerySection } from "@/templates/royal-temple/sections/GallerySection";
import { FamilySection } from "@/templates/royal-temple/sections/FamilySection";
import { DressSection } from "@/templates/royal-temple/sections/DressSection";
import { RsvpSection } from "@/templates/royal-temple/sections/RsvpSection";
import { ShagunBlock } from "@/templates/royal-temple/sections/ShagunSection";
import { VenueSection } from "@/templates/royal-temple/sections/VenueSection";
import { FooterSection } from "@/templates/royal-temple/sections/FooterSection";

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
