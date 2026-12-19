"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PRICE_INR } from "@/lib/utils";

/** Fixed 28px demo bar centered at viewport top + bottom CTA bar; hidden in ?preview=1. */
export function DemoChrome({ templateId, priceInr = PRICE_INR }: { templateId: string; priceInr?: number }) {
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
    window.addEventListener("kalash:lang-change", onLang);
    return () => {
      window.removeEventListener("kalash:lang-change", onLang);
    };
  }, []);

  if (isIframePreview) return null;

  return (
    <>
      <div
        data-demo-bar="1"
        className="fixed inset-x-0 top-0 z-[70] flex h-7 items-center border-b border-[rgba(242,196,90,0.3)] bg-[#2B1418]/95 text-[#FFF2D6]"
        style={{
          fontFamily: "var(--font-jost), var(--font-tiro), system-ui, sans-serif",
        }}
      >
        <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between px-5 md:px-8 xl:px-12">
          <Link
            href="/templates"
            className="inline-flex h-7 items-center whitespace-nowrap text-[13px] font-medium tracking-[0.04em] text-[#F2C45A] hover:underline md:text-[14px]"
          >
            {lang === "hi" ? "← सभी टेम्पलेट" : "← All templates"}
          </Link>
          <span className="hidden text-[13px] text-[rgba(255,242,214,0.8)] sm:inline md:text-[14px]">
            {lang === "hi" ? `डेमो पूर्वावलोकन · ₹${priceInr} (GST सहित)` : `Live demo · ₹${priceInr} — GST included`}
          </span>
        </div>
      </div>

      <Link
        href={`/login?template=${templateId}`}
        className="fixed left-[13px] right-[74px] z-[60] inline-flex h-[46px] items-center justify-between whitespace-nowrap rounded-full border border-[rgba(242,196,90,.6)] px-5 text-[14px] font-medium text-[var(--kt-on-dark,#FFF2D6)] shadow-[0_8px_24px_rgba(74,14,30,0.28)] lg:left-1/2 lg:right-auto lg:w-full lg:max-w-[560px] lg:-translate-x-1/2"
        style={{
          bottom: "var(--kt-chrome-bottom, calc(16px + env(safe-area-inset-bottom)))",
          background: "linear-gradient(180deg,#7A1F2B,#4A0E1E)",
          fontFamily: "var(--font-jost), var(--font-tiro), system-ui, sans-serif",
        }}
      >
        <span>{lang === "hi" ? "यह निमंत्रण अपनाएँ" : "Use this invite"}</span>
        <span className="inline-flex h-[30px] items-center rounded-full bg-[var(--kt-gold-light,#F2C45A)] px-3 text-[13px] font-semibold text-[var(--kt-maroon-deep,#4A0E1E)] md:text-[14px]">
          ₹{priceInr}
        </span>
      </Link>
    </>
  );
}
