"use client";

import dynamic from "next/dynamic";
import { PRICE_INR } from "@/lib/utils";
import {
  CornerToran,
  DiyaFlame,
  HangingBells,
  HeroArt,
  MarigoldBloom,
  ThemeFooter,
} from "@/components/art/Motifs";

const CelebrateParticles = dynamic(
  () => import("@/components/effects/CelebrateParticles").then((m) => m.CelebrateParticles),
  { ssr: false },
);
import { Reveal } from "@/components/effects/Reveal";
import { AddAllToCalendar } from "@/components/wedding/AddToCalendar";
import { Countdown } from "@/components/wedding/Countdown";
import { EnvelopeIntro } from "@/components/wedding/EnvelopeIntro";
import { DarshanIntro } from "@/components/cinematic/DarshanIntro";
import { MusicToggle } from "@/components/wedding/MusicToggle";
import { PhotoCarousel } from "@/components/wedding/PhotoCarousel";
import { ScrollStage } from "@/components/wedding/ScrollStage";
import { SceneStage } from "@/components/cinematic/SceneStage";
const GuestPhotoWall = dynamic(
  () => import("@/components/wedding/GuestPhotoWall").then((m) => m.GuestPhotoWall),
  { ssr: false },
);
import { GenericRsvp } from "@/components/invite/GenericRsvp";
import { GuestGreeting } from "@/components/invite/GuestGreeting";
import { LanguageToggle } from "@/components/invite/LanguageToggle";
import { LiveStreamChip } from "@/components/invite/LiveStreamChip";
import { ShareBar } from "@/components/invite/ShareBar";
import { ThingsToKnow } from "@/components/invite/ThingsToKnow";
import { ShagunSection } from "@/components/wedding/ShagunSection";
import { Timeline } from "@/components/wedding/Timeline";
import { FoilText } from "@/components/royal-temple/FoilText";
import { OrnamentDivider } from "@/components/royal-temple/OrnamentDivider";
import { PaperGrain } from "@/components/royal-temple/PaperGrain";
import type { TemplateId, WeddingData, WeddingRecord } from "@/lib/schema";
import { THEMES } from "@/lib/themes";
import { formatWeddingDate } from "@/lib/utils";

export type TemplateRenderProps = {
  wedding?: Pick<
    WeddingRecord,
    "id" | "templateId" | "data" | "slug" | "paymentStatus" | "published"
  >;
  data?: WeddingData;
  templateId?: TemplateId;
  showWatermark?: boolean;
  preview?: boolean;
  weddingId?: string;
  slug?: string;
};

export function GenericTemplate({
  wedding,
  data: dataProp,
  templateId: templateProp,
  showWatermark = false,
  preview = false,
  weddingId,
  slug,
}: TemplateRenderProps) {
  const data = dataProp || wedding?.data;
  const templateId = templateProp || wedding?.templateId || "royal-temple";
  if (!data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#FDFBF7] p-8 text-[#3E2723]">
        <p>Wedding content unavailable.</p>
      </div>
    );
  }

  const theme = THEMES[templateId];
  const isRoyalTemple = templateId === "royal-temple";
  const watermark =
    showWatermark || (wedding ? wedding.paymentStatus !== "paid" : false);
  const id = weddingId || wedding?.id;
  const liveSlug = slug || wedding?.slug;

  const page = (
    <div
      className={`relative min-h-screen overflow-x-hidden${isRoyalTemple ? " theme-royal-temple" : ""}`}
      style={{
        background: theme.ivory,
        color: theme.brown,
        fontFamily: theme.fontBody,
      }}
    >
      {isRoyalTemple && <PaperGrain />}
      <MusicToggle src={data.musicUrl || undefined} title={data.musicTitle} theme={theme} />

      {watermark && (
        <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center">
          <p
            className="rotate-[-28deg] select-none text-center text-3xl font-semibold uppercase tracking-[0.25em] opacity-[0.14] sm:text-5xl"
            style={{ color: theme.brown }}
          >
            Preview — pay ₹{PRICE_INR} to publish
          </p>
        </div>
      )}

      {/* HERO — omitted for royal-temple (DarshanIntro + Approach scenes) */}
      {!isRoyalTemple && (
      <>
      <section
        className="relative overflow-hidden px-4 pb-10 pt-8 sm:pt-12"
        style={{ background: theme.heroOverlay }}
      >
        <CelebrateParticles theme={theme} disabled={preview} />
        <div className="pointer-events-none absolute left-0 top-0" data-parallax data-speed="-12" data-parallax-layer="bg">
          <CornerToran color={theme.gold} />
        </div>
        <div className="pointer-events-none absolute right-0 top-0 -scale-x-100" data-parallax data-speed="-10" data-parallax-layer="bg">
          <CornerToran color={theme.gold} />
        </div>
        <div className="pointer-events-none absolute bottom-8 left-4 sm:left-10" data-parallax data-speed="6" data-parallax-layer="fg">
          <DiyaFlame color={theme.gold} flame={theme.terracotta} />
        </div>
        <div className="pointer-events-none absolute bottom-10 right-4 sm:right-12" data-parallax data-speed="8" data-parallax-layer="fg">
          <MarigoldBloom color={theme.gold} accent={theme.terracotta} />
        </div>
        {(theme.motifs.ornaments === "bells" || theme.motifs.ornaments === "toran") && (
          <div className="mb-2">
            <HangingBells color={theme.gold} />
          </div>
        )}

        <Reveal className="relative z-10 mx-auto max-w-3xl text-center">
          {!isRoyalTemple && (
            <div className="mb-4 flex flex-col items-center gap-3">
              <GuestGreeting className="text-lg" />
              <div className="flex flex-wrap items-center justify-center gap-2">
                <LanguageToggle />
                <LiveStreamChip />
              </div>
            </div>
          )}
          <p
            className={
              isRoyalTemple
                ? "rt-eyebrow mb-3"
                : "mb-3 text-[11px] uppercase tracking-[0.35em]"
            }
            style={
              isRoyalTemple
                ? undefined
                : { fontFamily: theme.fontDisplay, color: theme.gold }
            }
          >
            {preview ? "Live preview" : " शुभ विवाह · You are invited"}
          </p>
          <h1 className="leading-none">
            <span
              className={
                isRoyalTemple ? "rt-name block" : "block text-5xl sm:text-7xl"
              }
              style={
                isRoyalTemple
                  ? undefined
                  : { fontFamily: theme.fontDisplay, color: theme.brown }
              }
            >
              {data.groomName}
            </span>
            <span
              className={
                isRoyalTemple
                  ? "rt-script my-2 block text-[clamp(2rem,5vw,3.25rem)]"
                  : "my-2 block text-3xl sm:text-4xl"
              }
              style={
                isRoyalTemple
                  ? { color: theme.highlightGold ?? theme.gold }
                  : { fontFamily: theme.fontScript, color: theme.terracotta }
              }
            >
              weds
            </span>
            <span
              className={
                isRoyalTemple ? "rt-name block" : "block text-5xl sm:text-7xl"
              }
              style={
                isRoyalTemple
                  ? undefined
                  : { fontFamily: theme.fontDisplay, color: theme.brown }
              }
            >
              {data.brideName}
            </span>
          </h1>
          {isRoyalTemple && <OrnamentDivider className="mt-6" glyph="lotus" />}
          <p
            className={
              isRoyalTemple
                ? "rt-eyebrow mt-6"
                : "mt-6 text-sm uppercase tracking-[0.28em]"
            }
            style={
              isRoyalTemple
                ? { color: theme.green }
                : { fontFamily: theme.fontDisplay, color: theme.green }
            }
          >
            {formatWeddingDate(data.weddingDate)}
          </p>
        </Reveal>

        <div className="relative z-10 mt-6" data-parallax data-speed="-8">
          <HeroArt theme={theme} />
        </div>
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
          data-parallax
          data-speed="6"
          style={{
            background: `linear-gradient(transparent, ${theme.ivory})`,
          }}
        />
      </section>

      <section className="px-4 py-10">
        <div className="mx-auto max-w-xl text-center">
          <p
            className={isRoyalTemple ? "rt-eyebrow" : "text-[11px] uppercase tracking-[0.32em]"}
            style={{ color: theme.gold }}
          >
            Under the golden arch
          </p>
          {isRoyalTemple && <OrnamentDivider className="mt-4" glyph="kalash" />}
          <svg viewBox="0 0 640 180" className="mx-auto mt-3 w-full" aria-hidden>
            <path
              d="M40 170 V70 Q320 -10 600 70 V170"
              fill="none"
              stroke={theme.gold}
              strokeWidth="3"
            />
            <path d="M250 150 V90 H270 V150" fill={theme.brown} opacity="0.75" />
            <path d="M360 150 V90 H380 V150" fill={theme.terracotta} opacity="0.8" />
            <circle cx="260" cy="82" r="10" fill={theme.gold} />
            <circle cx="370" cy="82" r="10" fill={theme.pink} />
          </svg>
          <p className="text-sm opacity-70">
            {data.groomName} and {data.brideName} walk in together.
          </p>
        </div>
      </section>
      </>
      )}

      {/* FORMAL INVITE — omitted for royal-temple (Invitation scene) */}
      {!isRoyalTemple && (
      <section className="px-4 py-16">
        <Reveal className="relative mx-auto max-w-2xl overflow-hidden px-6 py-12 text-center sm:px-12">
          <div
            className="pointer-events-none absolute inset-3 border"
            style={{
              borderColor: theme.frame,
              borderRadius: "48% 48% 18px 18px / 18% 18% 18px 18px",
            }}
          />
          <p className="relative text-sm opacity-80" style={{ fontFamily: theme.fontBody }}>
            {data.groomParents}
          </p>
          <p className="relative mt-1 text-sm opacity-80">&</p>
          <p className="relative text-sm opacity-80">{data.brideParents}</p>
          <p
            className="relative mx-auto mt-6 max-w-md text-base italic leading-relaxed opacity-80"
            style={{ fontFamily: theme.fontScript, fontStyle: "normal" }}
          >
            {data.invitationLine}
          </p>
          <p
            className="relative mt-6 text-3xl sm:text-4xl"
            style={{ fontFamily: theme.fontDisplay, color: theme.terracotta }}
          >
            {data.groomName}{" "}
            <span style={{ fontFamily: theme.fontScript, color: theme.gold }}>and</span>{" "}
            {data.brideName}
          </p>
          {data.venueName && (
            <p className="relative mt-6 text-sm opacity-75">
              {data.venueName}
              {data.venueAddress ? ` · ${data.venueAddress}` : ""}
              {data.weddingTime ? ` · ${data.weddingTime}` : ""}
            </p>
          )}
        </Reveal>
      </section>
      )}

      {/* MEET / STORY */}
      {(data.coupleBio || data.loveStory) && (
        <section className="px-4 py-12" style={{ background: theme.accentSoft }}>
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2
              className={isRoyalTemple ? "rt-eyebrow" : "text-xs uppercase tracking-[0.3em]"}
              style={
                isRoyalTemple
                  ? undefined
                  : { fontFamily: theme.fontDisplay, color: theme.gold }
              }
            >
              Meet the Bride & Groom
            </h2>
            {isRoyalTemple && <OrnamentDivider className="mt-4" />}
            <p
              className={isRoyalTemple ? "rt-title mt-4" : "mt-4 text-3xl"}
              style={
                isRoyalTemple
                  ? undefined
                  : { fontFamily: theme.fontScript, color: theme.brown }
              }
            >
              {data.groomName} & {data.brideName}
            </p>
            <p
              className={
                isRoyalTemple
                  ? "rt-body mt-6 opacity-90"
                  : "mt-6 text-lg leading-relaxed opacity-90"
              }
            >
              {data.coupleBio || data.loveStory}
            </p>
            {data.coupleBio && data.loveStory && (
              <p className="mt-4 text-base leading-relaxed opacity-80">{data.loveStory}</p>
            )}
          </Reveal>
        </section>
      )}

      {/* TIMELINE — omitted for royal-temple (Celebrations scene flip cards) */}
      {!isRoyalTemple && data.events.length > 0 && (
        <section className="relative px-4 py-16">
          <div
            className="pointer-events-none absolute inset-x-0 top-8 opacity-40"
            data-parallax
            data-speed="-6"
            data-parallax-layer="mid"
          >
            <div className="mx-auto flex max-w-4xl justify-between px-6">
              <DiyaFlame color={theme.gold} flame={theme.terracotta} size={48} />
              <MarigoldBloom color={theme.gold} accent={theme.pink} size={56} />
            </div>
          </div>
          <Reveal className="mx-auto mb-8 max-w-3xl text-center">
            <h2
              className="text-3xl sm:text-4xl kalash-foil"
              style={{ fontFamily: theme.fontDisplay, color: theme.brown }}
            >
              Wedding Celebration Timeline
            </h2>
            <p className="mt-3 text-sm opacity-70">
              Mark your calendars, we can&apos;t wait to celebrate.
            </p>
            {liveSlug && <AddAllToCalendar slug={liveSlug} theme={theme} />}
          </Reveal>
          <Timeline
            events={data.events}
            theme={theme}
            coupleTitle={`${data.groomName} & ${data.brideName}`}
            slug={liveSlug}
          />
        </section>
      )}

      {/* TAGLINE + CAROUSEL */}
      <section className="px-4 py-16" style={{ background: theme.accentSoft }}>
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-base italic leading-relaxed opacity-80 sm:text-lg">{data.tagline}</p>
        </Reveal>
        <Reveal className="mt-4 text-center">
          <p
            className="text-2xl sm:text-3xl"
            style={{ fontFamily: theme.fontScript, color: theme.terracotta }}
          >
            Almost time to celebrate
          </p>
        </Reveal>
        <PhotoCarousel items={data.gallery} theme={theme} />
      </section>

      {/* FULL WIDTH PHOTO */}
      {data.heroPhotoUrl && (
        <section className="relative h-[42vh] min-h-[260px] w-full sm:h-[56vh]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={data.heroPhotoUrl}
            alt={`${data.groomName} and ${data.brideName}`}
            className="h-full w-full object-cover"
            loading="lazy"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(180deg, transparent 40%, ${theme.ivory})`,
            }}
          />
        </section>
      )}

      <section className="px-4 py-12 text-center">
        <Reveal>
          <p
            className={isRoyalTemple ? "rt-title" : "text-3xl sm:text-4xl"}
            style={
              isRoyalTemple
                ? undefined
                : { fontFamily: theme.fontScript, color: theme.brown }
            }
          >
            {data.lookingForwardText}
          </p>
        </Reveal>
      </section>

      {/* RSVP + MAP */}
      <section id="rsvp" className="px-4 py-16">
        <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-2">
          <Reveal>
            <div
              className="border p-6 backdrop-blur"
              style={{
                borderColor: `${theme.gold}55`,
                background: isRoyalTemple
                  ? (theme.parchment ?? theme.accentSoft)
                  : `${theme.ivory}ee`,
              }}
            >
              {isRoyalTemple ? (
                <FoilText as="h2" className="rt-title mb-4">
                  RSVP
                </FoilText>
              ) : (
                <h2
                  className="mb-4 text-xl"
                  style={{ fontFamily: theme.fontDisplay, color: theme.brown }}
                >
                  RSVP
                </h2>
              )}
              {data.rsvpEnabled ? (
                <GenericRsvp theme={theme} />
              ) : (
                <p className="text-sm opacity-70">RSVP is closed for this invitation.</p>
              )}
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="overflow-hidden border" style={{ borderColor: `${theme.gold}55` }}>
              {data.mapEmbedUrl ? (
                <iframe
                  title="Venue map"
                  src={data.mapEmbedUrl}
                  className="h-80 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div
                  className="flex h-80 items-center justify-center text-sm opacity-60"
                  style={{ background: theme.accentSoft }}
                >
                  Map coming soon
                </div>
              )}
              {data.mapLink && (
                <a
                  href={data.mapLink}
                  target="_blank"
                  rel="noreferrer"
                  className="block px-4 py-3 text-center text-sm"
                  style={{ color: theme.green }}
                >
                  Open in Google Maps
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {data.shagunEnabled && data.shagunUpiId && (
        <ShagunSection
          weddingId={id}
          slug={liveSlug}
          theme={theme}
          upiId={data.shagunUpiId}
          payeeName={data.shagunPayeeName || `${data.brideName} & ${data.groomName}`}
          note={data.shagunNote}
          preview={preview}
        />
      )}

      {data.photoWallEnabled && (
        <GuestPhotoWall weddingId={id} slug={liveSlug} theme={theme} preview={preview} />
      )}

      {/* FAQ */}
      {!isRoyalTemple && <ThingsToKnow />}

      {data.faqs.length > 0 && (
        <section className="px-4 py-16" style={{ background: theme.accentSoft }}>
          <Reveal className="mx-auto max-w-2xl">
            <h2
              className={
                isRoyalTemple ? "rt-title mb-8 text-center" : "mb-8 text-center text-3xl"
              }
              style={
                isRoyalTemple
                  ? undefined
                  : { fontFamily: theme.fontDisplay, color: theme.brown }
              }
            >
              {data.thingsToKnowIntro || "Things to know"}
            </h2>
            {isRoyalTemple && <OrnamentDivider className="mb-8" />}
            <div className="space-y-4">
              {data.faqs.map((faq) => (
                <details
                  key={faq.id}
                  className="border px-4 py-3"
                  style={{ borderColor: `${theme.gold}55`, background: theme.ivory }}
                >
                  <summary className="cursor-pointer text-base font-medium">{faq.question}</summary>
                  <p className="mt-2 text-sm leading-relaxed opacity-80">{faq.answer}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </section>
      )}

      {/* COUNTDOWN */}
      <section className="px-4 py-16">
        <Reveal className="mx-auto mb-8 max-w-2xl text-center">
          {isRoyalTemple ? (
            <FoilText as="h2" className="rt-title">
              The countdown begins
            </FoilText>
          ) : (
            <h2
              className="text-3xl sm:text-4xl"
              style={{ fontFamily: theme.fontDisplay, color: theme.brown }}
            >
              The countdown begins
            </h2>
          )}
          {isRoyalTemple ? (
            <OrnamentDivider className="mt-4" glyph="kalash" />
          ) : (
            <div
              className="mx-auto mt-4 h-px w-40"
              style={{
                background: `linear-gradient(90deg, transparent, ${theme.pink}, transparent)`,
              }}
            />
          )}
        </Reveal>
        <Countdown date={data.weddingDate} theme={theme} />
      </section>

      {/* FOOTER ART */}
      <footer className="relative pt-6">
        <div
          className="pointer-events-none absolute bottom-16 left-1/2 -translate-x-1/2 opacity-50"
          data-parallax
          data-speed="5"
          data-parallax-layer="fg"
        >
          <DiyaFlame color={theme.gold} flame={theme.terracotta} size={40} />
        </div>
        <div data-parallax data-speed="-4" data-parallax-layer="mid">
          <ThemeFooter theme={theme} />
        </div>
        {!isRoyalTemple && (
          <div className="bg-[#3E2723] px-4 py-6 text-[#FDFBF7]">
            <ShareBar
              primaryClass="min-h-11 rounded-full bg-[#F2C45A] px-4 text-sm font-semibold text-[#4A0E1E]"
              secondaryClass="min-h-11 rounded-full border border-[#F2C45A]/60 px-4 text-sm text-[#FDFBF7]"
            />
            <div className="mt-4 flex justify-center">
              <LanguageToggle onDark />
            </div>
          </div>
        )}
        <p
          className="bg-[#3E2723] py-4 text-center text-xs tracking-[0.2em] text-[#FDFBF7]/80"
        >
          Made with Kalash · कलश
        </p>
      </footer>
    </div>
  );

  if (templateId === "royal-temple") {
    return (
      <DarshanIntro
        theme={theme}
        groom={data.groomName}
        bride={data.brideName}
        preview={preview}
        weddingDate={data.weddingDate}
        venueName={data.venueName}
      >
        <SceneStage
          templateId={templateId}
          wedding={data}
          slug={liveSlug}
        >
          {page}
        </SceneStage>
      </DarshanIntro>
    );
  }

  return (
    <EnvelopeIntro theme={theme} groom={data.groomName} bride={data.brideName} preview={preview}>
      <ScrollStage disabled={preview}>{page}</ScrollStage>
    </EnvelopeIntro>
  );
}
