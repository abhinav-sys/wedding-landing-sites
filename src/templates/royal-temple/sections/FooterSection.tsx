"use client";

import Image from "next/image";
import Link from "next/link";
import { LanguageToggle } from "@/components/invite/LanguageToggle";
import { ShareBar } from "@/components/invite/ShareBar";
import { useInvite } from "@/lib/invite";

export function FooterSection() {
  const { wedding, t } = useInvite();
  const data = wedding.data;
  const mono = data.monogram || `${data.groomName[0]} ❖ ${data.brideName[0]}`;
  const families = [data.groomParents?.split(" ").pop(), data.brideParents?.split(" ").pop()]
    .filter(Boolean)
    .join(" & ");

  return (
    <footer data-section="footer" className="relative overflow-hidden text-center text-[#FFF2D6]">
      <div className="relative min-h-[500px] xl:min-h-[560px]">
        <Image
          src="/templates/royal-temple/scenes/s0-night-m-1080w.avif"
          alt=""
          aria-hidden
          fill
          unoptimized
          className="object-cover"
          sizes="100vw"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, #FFF6E5 0%, rgba(20,15,63,.76) 20%, #140F3F 44%, #140F3F 100%)",
          }}
        />
        <div className="rt-container--narrow relative z-[1] flex min-h-[500px] flex-col items-center justify-end pb-16 pt-28 xl:min-h-[560px] xl:pt-32">
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-10 w-10 text-[#F2C45A]"
          >
            <path d="M12 3.2c.5 1.1 1.4 1.9 2.4 2.2-.9.4-1.6 1.1-2 2-.4-.9-1.1-1.6-2-2 1-.3 1.9-1.1 2.4-2.2Z" />
            <path d="M8.2 9.2c1.1-.7 2.4-1.1 3.8-1.1s2.7.4 3.8 1.1c.6 2.2.2 4.4-1.1 6.1-.7.9-1.6 1.6-2.7 2v2.5h-2v-2.5c-1.1-.4-2-1.1-2.7-2-1.3-1.7-1.7-3.9-1.1-6.1Z" />
            <ellipse cx="12" cy="9.4" rx="5.2" ry="1.3" opacity="0.85" />
          </svg>
          <p className="rt-h2 mt-4" style={{ color: "#F2C45A" }}>
            {mono}
          </p>
          {data.hashtag && (
            <p className="rt-label mt-3 text-[#FFF2D6]">
              {data.hashtag}
            </p>
          )}
          <p className="rt-lead mt-4 text-[#F2C45A]">
            {t("rt.footer.thanks")}
          </p>
          <p
            className="rt-lead mt-2 not-italic"
            style={{ color: "#FFFCF4", fontWeight: 500, textShadow: "0 1px 6px rgba(0,0,0,.45)" }}
          >
            {t("rt.footer.love", { families: families || "Sharma & Mehta" })}
          </p>
          <div className="mt-6 flex flex-col items-center gap-3">
            <ShareBar
              primaryClass="rt-pill-primary"
              secondaryClass="rt-pill-secondary"
            />
            <button
              type="button"
              aria-label={t("rt.footer.top")}
              className="rt-body flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(242,196,90,.6)] text-[#FFF2D6]"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              ↑
            </button>
          </div>
          <LanguageToggle className="mt-5" onDark />
          <Link
            href="/?ref=invite"
            className="rt-caption mt-4 inline-flex min-h-[44px] items-center justify-center px-3 pb-4 text-[rgba(255,242,214,.84)]"
          >
            {t("rt.footer.made")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
