"use client";

import Image from "next/image";
import { useInvite } from "@/lib/invite";
import { useReveal } from "@/components/effects/useReveal";
import { OrnamentDivider } from "@/components/royal-temple/OrnamentDivider";

export function StorySection() {
  const { wedding, t } = useInvite();
  const data = wedding.data;
  const ref = useReveal<HTMLElement>({ childSelector: "[data-reveal]" });
  const milestones =
    data.story?.milestones?.length
      ? data.story.milestones
      : data.loveStory
        ? [
            {
              id: "ls",
              year: "",
              title: t("rt.story.title"),
              body: data.loveStory,
            },
          ]
        : [];

  if (milestones.length === 0 && !data.heroPhotoUrl) return null;

  return (
    <section
      ref={ref}
      data-section="story"
      className="relative px-4 pb-16 pt-14"
      style={{
        background: "linear-gradient(180deg,#D9B08C 0%,#FBE3DC 18%,#FFF6E5 45%)",
      }}
    >
      <div className="mx-auto max-w-[390px] text-center xl:max-w-[720px]" data-reveal>
        <p className="rt-hindi text-[14px] text-[var(--kt-gold-text)]">{t("rt.story.hi")}</p>
        <p className="rt-eyebrow mt-1 text-[var(--kt-maroon)]">{t("rt.story.eyebrow")}</p>
        <h2 className="rt-h2 mx-auto mt-3 max-w-[300px]">{t("rt.story.title")}</h2>
      </div>

      {data.heroPhotoUrl && (
        <div className="relative mx-auto mt-8 w-[300px]" data-reveal>
          <div
            className="relative overflow-hidden"
            style={{
              height: 400,
              borderRadius: "150px 150px 20px 20px",
              border: "2px solid #B8801A",
              boxShadow: "var(--kt-shadow-card)",
              padding: 8,
              background: "#FFF6E5",
            }}
          >
            <div className="relative h-full w-full overflow-hidden" style={{ borderRadius: "142px 142px 12px 12px" }}>
              <Image
                src={data.heroPhotoUrl}
                alt=""
                fill
                unoptimized
                sizes="(max-width:768px) 300px, 380px"
                className="object-cover"
              />
            </div>
          </div>
          <Image
            src="/templates/royal-temple/layers/motif-floral-corner.png"
            alt=""
            width={90}
            height={90}
            unoptimized
            className="pointer-events-none absolute -left-2 -top-2"
          />
          <Image
            src="/templates/royal-temple/layers/motif-floral-corner.png"
            alt=""
            width={90}
            height={90}
            unoptimized
            className="pointer-events-none absolute -right-2 -top-2 -scale-x-100"
          />
        </div>
      )}

      <ol className="relative mx-auto mt-10 max-w-[342px] pl-10">
        <span
          aria-hidden
          className="absolute bottom-2 left-6 top-2 w-[2px]"
          style={{ background: "rgba(184,128,26,.55)" }}
        />
        {milestones.map((m) => (
          <li key={m.id} className="relative mb-8" data-reveal>
            <span
              aria-hidden
              className="absolute -left-10 top-1 h-4 w-4 rounded-full border-[3px] border-[var(--kt-maroon)] bg-[#F2C45A]"
            />
            {m.year && (
              <p
                className="text-[18px] italic text-[var(--kt-gold-text)]"
                style={{ fontFamily: "var(--font-cormorant), serif" }}
              >
                {m.year}
              </p>
            )}
            <h3
              className="text-[24px] font-semibold leading-[1.15] text-[var(--kt-maroon-deep)]"
              style={{ fontFamily: "var(--font-cormorant), serif" }}
            >
              {m.title}
            </h3>
            <p className="rt-body mt-1">{m.body}</p>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex justify-center">
        <OrnamentDivider />
      </div>
    </section>
  );
}
