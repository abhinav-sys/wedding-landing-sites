"use client";

import { useInvite } from "@/lib/invite";

export function LanguageToggle({
  className = "",
  onDark = false,
}: {
  className?: string;
  onDark?: boolean;
}) {
  const { lang, setLang, t, wedding } = useInvite();
  const mode = wedding.data.language || "both";
  if (mode !== "both") return null;

  const active = onDark ? "text-[#F2C45A]" : "text-[var(--kt-maroon-deep,#4A0E1E)]";
  const idle = onDark ? "text-[rgba(255,242,214,.7)]" : "text-[var(--kt-muted,#6B4A45)]";
  const btn =
    "inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-[length:var(--rt-fs-label,13px)] tracking-wide focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

  return (
    <div
      className={`flex items-center gap-1 ${className}`}
      role="group"
      aria-label={t("invite.lang.en")}
    >
      <button
        type="button"
        className={`${btn} ${lang === "en" ? active : idle}`}
        aria-pressed={lang === "en"}
        onClick={() => setLang("en")}
      >
        {t("invite.lang.en")}
      </button>
      <span aria-hidden className="text-[length:var(--rt-fs-label,13px)] opacity-60">
        |
      </span>
      <button
        type="button"
        className={`${btn} ${lang === "hi" ? active : idle}`}
        aria-pressed={lang === "hi"}
        onClick={() => setLang("hi")}
        lang="hi"
      >
        {t("invite.lang.hi")}
      </button>
    </div>
  );
}