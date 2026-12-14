"use client";

import Image from "next/image";
import { useInvite } from "@/lib/invite";
import { useReveal } from "@/components/effects/useReveal";
import { OrnamentDivider } from "@/components/royal-temple/OrnamentDivider";

const DEMO_STORY_HI: Record<string, { title: string; body: string }> = {
  "A chance meeting": {
    title: "पहली मुलाकात",
    body: "कॉलेज के गलियारों, साझा गीतों और तीन घंटे चली पहली चाय की गपशप से इस सफ़र की शुरुआत हुई।",
  },
  "Families intertwine": {
    title: "दो परिवारों का मिलन",
    body: "जयपुर की सर्दियाँ, मंदिर के आँगन और दोनों परिवारों की हँसी ने इस रिश्ते को और गहरा कर दिया।",
  },
  "The promise": {
    title: "जीवनभर का वादा",
    body: "गेंदे के फूलों की रोशनी में एक प्यारी-सी हाँ — और फरवरी में होने वाले शुभ विवाह की प्रतीक्षा।",
  },
  "The proposal in Udaipur": {
    title: "उदयपुर में जीवनभर का वादा",
    body: "सूर्यास्त के समय, तारों भरी छत के नीचे और एक साधारण-सी हाँ ने दो परिवारों को एक डोर में बाँध दिया।",
  },
  "Today, with you": {
    title: "आज, आपके आशीर्वाद के साथ",
    body: "हमारे परिवार, हमारी रीतियाँ और जीवन भर की खुशियों की ओर पहला कदम — आपके स्नेह के संग।",
  },
};

export function StorySection() {
  const { wedding, t, lang } = useInvite();
  const data = wedding.data;
  const ref = useReveal<HTMLElement>({ childSelector: "[data-reveal]" });
  if (!data.storyEnabled) return null;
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
      className="rt-sec relative"
      style={{
        backgroundImage:
          "url('/templates/royal-temple/ui/paper-grain-512w.webp'), linear-gradient(180deg,#e9c8aa 0%,#FBE3DC 22%,#FFF6E5 65%,#F6EEDB 100%)",
        backgroundSize: "256px 256px, 100% 100%",
      }}
    >
      <div className="rt-container--narrow">
        <div className="rt-head">
          <p className="rt-hindi text-[var(--kt-gold-text)]">{t("rt.story.hi")}</p>
          <p className="rt-eyebrow text-[var(--kt-maroon)]">{t("rt.story.eyebrow")}</p>
          <h2 className="rt-h2">{t("rt.story.title")}</h2>
        </div>
      </div>

      <div className="rt-container lg:grid lg:grid-cols-[360px_1fr] lg:items-center lg:gap-12">
        {data.heroPhotoUrl && (
          <div className="relative mx-auto w-[300px]" data-reveal>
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
              <div
                className="relative h-full w-full overflow-hidden"
                style={{ borderRadius: "142px 142px 12px 12px" }}
              >
                <Image
                  src={data.heroPhotoUrl}
                  alt="Couple portrait"
                  fill
                  unoptimized
                  sizes="(max-width:768px) 300px, 320px"
                  className="object-cover object-[50%_20%]"
                />
              </div>
            </div>
            <Image
              src="/templates/royal-temple/layers/corner-floral-photo-left.webp"
              alt=""
              aria-hidden
              width={90}
              height={90}
              unoptimized
              className="pointer-events-none absolute -left-3 -top-3 opacity-90"
            />
            <Image
              src="/templates/royal-temple/layers/corner-floral-photo-right.webp"
              alt=""
              aria-hidden
              width={90}
              height={90}
              unoptimized
              className="pointer-events-none absolute -right-3 -top-3 opacity-90"
            />
          </div>
        )}

        <div className="mt-10 lg:mt-0 lg:rounded-[28px] lg:border lg:border-[rgba(184,128,26,0.35)] lg:bg-[#fff8ea] lg:p-8 lg:shadow-[var(--kt-shadow-card)]">
          <ol className="relative mx-auto max-w-[342px] pl-10 lg:max-w-none">
            <span
              aria-hidden
              className="absolute bottom-2 left-6 top-2 w-[2px]"
              style={{ background: "rgba(184,128,26,.55)" }}
            />
            {milestones.map((m) => (
              <li key={m.id} className="relative mb-7 last:mb-0" data-reveal>
                <span
                  aria-hidden
                  className="absolute -left-10 top-1 h-4 w-4 rounded-full border-[3px] border-[var(--kt-maroon)] bg-[#F2C45A]"
                />
                {m.year && (
                  <p className="rt-lead italic text-[var(--kt-gold-text)]">
                    {m.year}
                  </p>
                )}
                <h3 className="rt-h3 font-semibold text-[var(--kt-maroon-deep)]">
                  {lang === "hi" ? (DEMO_STORY_HI[m.title]?.title ?? m.title) : m.title}
                </h3>
                <p className="rt-body mt-1">
                  {lang === "hi" ? (DEMO_STORY_HI[m.title]?.body ?? m.body) : m.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <OrnamentDivider />
      </div>
    </section>
  );
}
