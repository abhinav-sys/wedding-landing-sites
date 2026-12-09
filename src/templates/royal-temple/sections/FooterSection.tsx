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
        <div className="relative z-[1] flex min-h-[500px] flex-col items-center justify-end px-4 pb-10 pt-28 xl:min-h-[560px] xl:pt-32">
          <Image
            src="/templates/royal-temple/layers/motif-kalash.webp"
            alt=""
            aria-hidden
            width={48}
            height={48}
            unoptimized
          />
          <p
            className="mt-3 text-[64px] font-semibold leading-none text-[#F2C45A]"
            style={{ fontFamily: "var(--font-cormorant), serif" }}
          >
            {mono}
          </p>
          {data.hashtag && (
            <p
              className="mt-3 text-[13px] tracking-[0.22em]"
              style={{ fontFamily: "var(--font-cinzel-label), serif" }}
            >
              {data.hashtag}
            </p>
          )}
          <p
            className="mt-4 text-[22px] text-[#F2C45A]"
            style={{ fontFamily: "var(--font-tiro), serif" }}
          >
            {t("rt.footer.thanks")}
          </p>
          <p
            className="mt-2 max-w-[320px] text-[20px] italic xl:max-w-[720px]"
            style={{ fontFamily: "var(--font-cormorant), serif" }}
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
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(242,196,90,.6)]"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              ↑
            </button>
          </div>
          <LanguageToggle className="mt-5" onDark />
          <Link
            href="/?ref=invite"
            className="mt-4 inline-flex min-h-[44px] items-center justify-center px-3 pb-4 text-[12px] text-[rgba(255,242,214,.78)]"
            style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
          >
            {t("rt.footer.made")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
