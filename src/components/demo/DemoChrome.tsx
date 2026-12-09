"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PRICE_INR } from "@/lib/utils";

/** Minimal demo chrome — hidden in ?preview=1 iframe mode. */
export function DemoChrome({ templateId }: { templateId: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [isIframePreview, setIsIframePreview] = useState(false);
  const [lang, setLang] = useState<"en" | "hi">("en");

  useEffect(() => {
    setIsIframePreview(new URLSearchParams(window.location.search).get("preview") === "1");
    try {
      const urlLang = new URLSearchParams(window.location.search).get("lang");
      const stored = window.localStorage.getItem("kalash-invite-lang");
      if (urlLang === "hi" || urlLang === "en") setLang(urlLang);
      else if (stored === "hi" || stored === "en") setLang(stored);
    } catch {
      /* ignore */
    }
    const onLang = (e: Event) => {
      const detail = (e as CustomEvent<"en" | "hi">).detail;
      if (detail === "hi" || detail === "en") setLang(detail);
    };
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("kalash:lang-change", onLang);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("kalash:lang-change", onLang);
    };
  }, []);

  if (isIframePreview) return null;

  return (
    <>
      {!scrolled && (
        <Link
          href="/templates"
          className="fixed left-3 z-[70] inline-flex min-h-[44px] min-w-[44px] items-center"
          style={{
            top: "calc(2px + env(safe-area-inset-top))",
            fontFamily: "var(--font-jost), system-ui, sans-serif",
          }}
        >
          <span className="inline-flex h-7 items-center whitespace-nowrap rounded-full border border-[rgba(184,128,26,.35)] bg-[rgba(255,246,229,.85)] px-3 text-[12px] text-[var(--kt-maroon-deep,#4A0E1E)] backdrop-blur-[14px]">
            {lang === "hi" ? "← सभी टेम्पलेट" : "← All templates"}
          </span>
        </Link>
      )}
      <Link
        href={`/login?template=${templateId}`}
        className="fixed left-[13px] right-[74px] z-[60] inline-flex h-[46px] items-center justify-between whitespace-nowrap rounded-full border border-[rgba(242,196,90,.6)] px-5 text-[15px] font-semibold text-[var(--kt-on-dark,#FFF2D6)] shadow-[0_8px_24px_rgba(74,14,30,0.28)] lg:left-1/2 lg:right-auto lg:w-full lg:max-w-[560px] lg:-translate-x-1/2"
        style={{
          bottom: "var(--kt-chrome-bottom, calc(16px + env(safe-area-inset-bottom)))",
          background: "linear-gradient(180deg,#7A1F2B,#4A0E1E)",
          fontFamily: "var(--font-jost), system-ui, sans-serif",
        }}
      >
        <span>{lang === "hi" ? "यह निमंत्रण अपनाएँ" : "Use this invite"}</span>
        <span className="inline-flex h-[30px] items-center rounded-full bg-[var(--kt-gold-light,#F2C45A)] px-3 text-[14px] font-bold text-[var(--kt-maroon-deep,#4A0E1E)]">
          ₹{PRICE_INR}
        </span>
      </Link>
    </>
  );
}
