"use client";

import { useInvite } from "@/lib/invite";

export function GuestGreeting({ className = "" }: { className?: string }) {
  const { guest, lang, t } = useInvite();
  const name = guest?.name?.trim();
  const line = name
    ? t(lang === "hi" ? "invite.greeting.hi" : "invite.greeting.dear", { name })
    : t(lang === "hi" ? "invite.greeting.fallbackHi" : "invite.greeting.fallback");

  return (
    <p className={className} lang={lang === "hi" ? "hi" : "en"}>
      {line}
    </p>
  );
}