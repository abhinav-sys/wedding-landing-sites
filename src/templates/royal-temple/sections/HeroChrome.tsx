"use client";

import { useInvite, useMusic } from "@/lib/invite";

/** Centered 48px glass header sitting cleanly below the 28px demo bar + music button. */
export function HeroChrome() {
  const { wedding, t, demo, preview, lang, setLang } = useInvite();
  const music = useMusic();
  const data = wedding.data;
  const mono = data.monogram || `${data.groomName[0]} ❖ ${data.brideName[0]}`;
  const showLangPill = (data.language || "both") === "both";

  const headerTop = demo && !preview ? "28px" : "0px";

  return (
    <>
      <header
        className="fixed inset-x-0 z-[55] flex h-12 items-center"
        style={{ top: headerTop }}
      >
        <div
          className="rt-container flex h-12 items-center justify-between"
          style={{
            background: "rgba(255,246,229,.86)",
            backdropFilter: "blur(12px) saturate(1.15)",
            borderBottom: "1px solid rgba(184,128,26,.3)",
          }}
        >
          <span
            className="font-semibold tracking-[0.04em] text-[var(--kt-maroon-deep)]"
            style={{
              fontFamily: "var(--font-cormorant), var(--font-tiro), serif",
              fontSize: "var(--rt-fs-lead)",
            }}
          >
            {mono.replace("❖", " ❖ ")}
          </span>
          <div className="flex items-center gap-2">
            {showLangPill && (
              <div
                className="inline-flex h-8 items-center rounded-full border border-[rgba(184,128,26,.4)] bg-[rgba(255,246,229,.9)] px-1 font-medium"
                style={{ fontSize: "var(--rt-fs-label)" }}
                role="group"
                aria-label="Language"
              >
                <button
                  type="button"
                  aria-pressed={lang === "en"}
                  onClick={() => setLang("en")}
                  className="rt-label inline-flex min-h-[44px] min-w-[44px] items-center justify-center"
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
                  className="rt-label inline-flex min-h-[44px] min-w-[44px] items-center justify-center"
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
              className="rt-pill-primary h-8 min-h-[34px] px-4"
            >
              {t("rt.hero.rsvp")}
            </a>
          </div>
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
