import type { Metadata } from "next";
import type { GuestRecord, WeddingRecord } from "@/lib/schema";
import { formatWeddingDate } from "@/lib/utils";

/** Current invite metadata; track 05 owns enhancements. */
export function buildInviteMetadata(
  wedding: WeddingRecord,
  guest?: GuestRecord | null,
): Metadata {
  const title = `${wedding.data.groomName} & ${wedding.data.brideName} Wedding`;
  const guestBit = guest?.name ? ` · For ${guest.name}` : "";
  const description = `${formatWeddingDate(wedding.data.weddingDate)}${
    wedding.data.venueName ? ` · ${wedding.data.venueName}` : ""
  }${guestBit}`;

  const image = wedding.data.ogImageUrl || wedding.data.heroPhotoUrl || undefined;

  return {
    title,
    description,
    robots: wedding.data.privacy?.noindex === false ? undefined : { index: false, follow: false },
    openGraph: {
      title,
      description,
      images: image ? [{ url: image }] : undefined,
    },
  };
}
