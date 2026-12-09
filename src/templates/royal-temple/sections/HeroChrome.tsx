"use client";

import { useEffect, useState } from "react";
import { useInvite, useMusic } from "@/lib/invite";

/** Glass header + music button (M01 chrome). Demo pill lives in DemoChrome. */
export function HeroChrome() {
  const { wedding, t, demo, preview, lang, setLang } = useInvite();
  const music = useMusic();
  const [pastHero, setPastHero] = useState(false);
  const data = wedding.data;
  const mono = data.monogram || `${data.groomName[0]} ❖ ${data.brideName[0]}`;
  const showLangPill = (data.language || "both") === "both";

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.85);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Demo chrome owns the top-left back link; keep invite header clear of it outside preview iframe.
  const headerTop =
    demo && !preview
      ? "calc(48px + env(safe-area-inset-top))"
      : "calc(12px + env(safe-area-inset-top))";

  return (
    <>
      <style>{`:root{--kt-chrome-top:${demo && !preview ? "56px" : "60px"};}`}</style>
      <header
        className="fixed left-3 right-3 z-[55] flex items-center justify-between px-4"
        style={{
          top: headerTop,
          height: pastHero ? 40 : 48,
          borderRadius: 999,
          background: "rgba(255,246,229,.78)",
          backdropFilter: "blur(14px) saturate(1.2)",
          border: "1px solid rgba(184,128,26,.35)",
          maxWidth: pastHero ? 420 : undefined,
          marginInline: pastHero ? "auto" : undefined,
          transition: "height .25s var(--kt-ease-out), max-width .25s",
        }}
      >
        <span
          className="text-[14px] font-semibold tracking-wide text-[var(--kt-maroon-deep)]"
          style={{ fontFamily: "var(--font-cinzel-label), serif" }}
        >
          {mono.replace("❖", " ❖ ")}
        </span>
        <div className="flex items-center gap-1.5">
          {showLangPill && (
            <div
              className="inline-flex h-8 items-center rounded-full border border-[rgba(184,128,26,.4)] bg-[rgba(255,246,229,.9)] px-0.5 text-[12px] font-semibold"
              role="group"
              aria-label="Language"
            >
              <button
                type="button"
                aria-pressed={lang === "en"}
                onClick={() => setLang("en")}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center"
              >
                <span
                  className="inline-flex h-6 items-center rounded-full px-2.5 transition"
                  style={{
                    background: lang === "en" ? "#4A0E1E" : "transparent",
                    color: lang === "en" ? "#F2C45A" : "#4A0E1E",
                  }}
                >
                  EN
                </span>
              </button>
              <button
                type="button"
                lang="hi"
                aria-pressed={lang === "hi"}
                onClick={() => setLang("hi")}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center"
              >
                <span
                  className="inline-flex h-6 items-center rounded-full px-2.5 transition"
                  style={{
                    background: lang === "hi" ? "#4A0E1E" : "transparent",
                    color: lang === "hi" ? "#F2C45A" : "#4A0E1E",
                  }}
                >
                  हि
                </span>
              </button>
            </div>
          )}
          <a
            href="#rsvp"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-[12px] font-semibold tracking-[0.16em] text-[#F2C45A]"
            style={{ fontFamily: "var(--font-cinzel-label), serif" }}
          >
            <span
              className="inline-flex h-7 items-center whitespace-nowrap rounded-full px-3"
              style={{ background: "linear-gradient(180deg,#7A1F2B,#4A0E1E)" }}
            >
              {t("rt.hero.rsvp")}
            </span>
          </a>
        </div>
      </header>

      {!demo && data.rsvpEnabled && (
        <a
          href="#rsvp"
          className="rt-pill-primary fixed left-[13px] right-[74px] z-[60]"
          style={{
            bottom: "var(--kt-chrome-bottom)",
            height: 46,
          }}
        >
          {t("rt.hero.rsvp")}
        </a>
      )}

      {!preview && (
        <button
          type="button"
          aria-label={music.state === "on" ? t("invite.music.pause") : t("invite.music.play")}
          aria-pressed={music.state === "on"}
          onClick={() => void music.toggle()}
          className="fixed z-[60] flex h-[46px] w-[46px] items-center justify-center rounded-full border border-[rgba(242,196,90,.7)]"
          style={{
            right: 14,
            bottom: "var(--kt-chrome-bottom, calc(16px + env(safe-area-inset-bottom)))",
            backgroundColor: "var(--kt-maroon-deep, #4A0E1E)",
          }}
        >
          {music.state === "on" ? (
            <span className="flex items-end gap-[3px]" aria-hidden>
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-[3px] rounded-sm bg-[#F2C45A]"
                  style={{
                    height: 14,
                    transformOrigin: "bottom",
                    animation: `rt-wave .9s ease-in-out ${i * 0.15}s infinite alternate`,
                  }}
                />
              ))}
            </span>
          ) : (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#F2C45A"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
          )}
        </button>
      )}

    </>
  );
}
