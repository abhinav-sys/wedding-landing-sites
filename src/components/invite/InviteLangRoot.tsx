"use client";

import type { ReactNode } from "react";
import { useInvite } from "@/lib/invite";

export function InviteLangRoot({ children }: { children: ReactNode }) {
  const { lang } = useInvite();
  return (
    <div lang={lang === "hi" ? "hi" : "en"} data-invite-lang={lang} className="contents">
      {children}
    </div>
  );
}