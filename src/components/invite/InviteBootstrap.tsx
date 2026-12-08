"use client";

import { useInvite, useTrack } from "@/lib/invite";
import { MusicEngine } from "@/lib/invite/MusicEngine";
import { MusicConsent } from "@/components/invite/MusicConsent";

/** Mount analytics + audio engine once per invite. */
export function InviteBootstrap() {
  useTrack();
  const { lang, templateId } = useInvite();

  return (
  <>
    <MusicEngine />
    {templateId !== "royal-temple" && <MusicConsent />}
    <span className="sr-only" aria-hidden>
      {lang}
    </span>
    </>
  );
}