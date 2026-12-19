"use client";

import { useInvite, useTrack } from "@/lib/invite";
import { MusicEngine } from "@/lib/invite/MusicEngine";
import { MusicConsent } from "@/components/invite/MusicConsent";

/** Mount analytics + audio engine once per invite. */
/** 3D designs start their own sound from the opening tap, so they need no prompt. */
const OWN_SOUND = ["deepotsav-ghat", "banyan-vows", "monsoon-courtyard", "saffron-caravan", "sheesh-mahal"];

export function InviteBootstrap() {
  useTrack();
  const { templateId } = useInvite();

  return (
  <>
    {!OWN_SOUND.includes(templateId) && <MusicEngine />}
    {templateId !== "royal-temple" && !OWN_SOUND.includes(templateId) && <MusicConsent />}
    </>
  );
}