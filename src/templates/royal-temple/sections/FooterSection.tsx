"use client";

import Image from "next/image";
import Link from "next/link";
import { useInvite, useShare } from "@/lib/invite";

export function FooterSection() {
  const { wedding, t, lang, setLang } = useInvite();
  const share = useShare();
  const data = wedding.data;
  const mono = data.monogram || `${data.groomName[0]} ❖ ${data.brideName[0]}`;
  const families = [data.groomParents?.split(" ").pop(), data.brideParents?.split(" ").pop()]
    .filter(Boolean)
    .join(" & ");

  return (
    <footer data-section="footer" className="relative overflow-hidden text-center text-[#FFF2D6]">
      <div className="relative h-[320px] xl:h-[420px]">
        <Image
          src="/templates/royal-temple/scenes/scene-intro-clean.jpg"
          alt=""
          fill
          unoptimized
          className="object-cover"
          sizes="100vw"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, #FFF6E5 0%, rgba(20,15,63,.55) 35%, #140F3F 100%)",
          }}
        />
        <div className="relative z-[1] flex h-full flex-col items-center justify-end px-4 pb-10">
          <Image
            src="/templates/royal-temple/layers/motif-kalash.png"
            alt=""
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
              className="mt-3 text-[12px] tracking-[0.22em]"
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
          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              className="rt-pill-primary"
              onClick={() => void share.share()}
            >
              {t("rt.footer.share")}
            </button>
            <button
              type="button"
              aria-label={t("rt.footer.top")}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(242,196,90,.6)]"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              ↑
            </button>
          </div>
          <div className="mt-5 flex items-center gap-2 text-[12px]" style={{ fontFamily: "var(--font-cinzel-label), serif" }}>
            <button
              type="button"
              aria-pressed={lang === "en"}
              className={lang === "en" ? "text-[#F2C45A]" : "text-[rgba(255,242,214,.7)]"}
              onClick={() => setLang("en")}
            >
              EN
            </button>
            <span aria-hidden>|</span>
            <button
              type="button"
              aria-pressed={lang === "hi"}
              className={lang === "hi" ? "text-[#F2C45A]" : "text-[rgba(255,242,214,.7)]"}
              onClick={() => setLang("hi")}
            >
              हिं
            </button>
          </div>
          <Link
            href="/?ref=invite"
            className="mt-6 pb-24 text-[12px] text-[rgba(255,242,214,.7)]"
            style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
          >
            {t("rt.footer.made")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
