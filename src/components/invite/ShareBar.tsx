"use client";

import { useState } from "react";
import { useInvite, useShare } from "@/lib/invite";

type Props = {
  className?: string;
  primaryClass?: string;
  secondaryClass?: string;
};

export function ShareBar({
  className = "",
  primaryClass = "min-h-11 rounded-full px-4 text-sm font-semibold",
  secondaryClass = primaryClass,
}: Props) {
  const { guest, t } = useInvite();
  const share = useShare();
  const [live, setLive] = useState("");

  async function run(personal?: boolean) {
    const result = await share.share({ personal });
    if (result === "copied") {
      setLive(t("invite.share.copied"));
      window.setTimeout(() => setLive(""), 2400);
    }
  }

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={primaryClass} onClick={() => void run(false)}>
          {t("invite.share.title")}
        </button>
        {guest?.token && (
          <button type="button" className={secondaryClass} onClick={() => void run(true)}>
            {t("invite.share.personal")}
          </button>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
    </div>
  );
}