export const GUEST_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;

export const MAX_GUEST_PHOTO_BYTES = 2 * 1024 * 1024;

export function isGuestImageType(mime: string) {
  return (GUEST_IMAGE_TYPES as readonly string[]).includes(mime);
}

export function guestPhotoTooLarge(bytes: number) {
  return bytes > MAX_GUEST_PHOTO_BYTES;
}

export function approvedGuestPhotos<T extends { status: string }>(rows: T[]) {
  return rows.filter((row) => row.status === "approved");
}

export function extForGuestImage(mime: string) {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  if (mime === "image/gif") return "gif";
  return "jpg";
}
