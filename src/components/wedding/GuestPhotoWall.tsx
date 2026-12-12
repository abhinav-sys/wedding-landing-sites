"use client";

import { FormEvent, useEffect, useState } from "react";
import imageCompression from "browser-image-compression";
import { MasonryPhotoAlbum } from "react-photo-album";
import Lightbox from "yet-another-react-lightbox";
import "react-photo-album/masonry.css";
import "yet-another-react-lightbox/styles.css";
import type { GuestPhotoRecord } from "@/lib/schema";
import type { ThemeTokens } from "@/lib/themes";

export function GuestPhotoWall({
  weddingId,
  slug,
  theme,
  preview,
}: {
  weddingId?: string;
  slug?: string;
  theme: ThemeTokens;
  preview?: boolean;
}) {
  const [photos, setPhotos] = useState<GuestPhotoRecord[]>([]);
  const [index, setIndex] = useState(-1);
  const [name, setName] = useState("");
  const [caption, setCaption] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const live = Boolean(weddingId && weddingId !== "preview" && !preview);

  useEffect(() => {
    if (!live) return;
    const params = new URLSearchParams(slug ? { slug } : { weddingId: weddingId! });
    fetch(`/api/guest-photos?${params.toString()}`)
      .then((res) => res.json())
      .then((json) => {
        if (Array.isArray(json.photos)) setPhotos(json.photos);
      })
      .catch(() => undefined);
  }, [live, slug, weddingId]);

  async function onUpload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem("photo") as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.type === "image/svg+xml") {
      setStatus("Use a JPEG, PNG, WebP, or GIF.");
      return;
    }
    setBusy(true);
    setStatus("");
    try {
      const compressed = await imageCompression(file, {
        maxSizeMB: 0.9,
        maxWidthOrHeight: 1600,
        useWebWorker: true,
        fileType: file.type === "image/png" ? "image/png" : "image/jpeg",
      }).catch(() => file);
      const size = await measure(compressed);
      const dataUrl = await readFile(compressed);
      const res = await fetch("/api/guest-photos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weddingId,
          slug,
          guestName: name,
          caption,
          dataUrl,
          width: size.width,
          height: size.height,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");
      setStatus("Sent. The couple will approve it before it appears here.");
      setName("");
      setCaption("");
      input.value = "";
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  const album = photos.map((photo) => ({
    src: photo.url,
    width: photo.width || 1200,
    height: photo.height || 900,
    alt: photo.caption || photo.guestName,
    key: photo.id,
  }));

  return (
    <section id="photo-wall" className="px-4 py-16">
      <div className="mx-auto max-w-5xl">
        <h2 className="text-center text-3xl" style={{ fontFamily: theme.fontDisplay, color: theme.brown }}>
          Guest photo wall
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-sm opacity-70">
          Share a moment from the celebration. Photos appear after the couple approves them.
        </p>
        {album.length > 0 && (
          <div className="mt-8">
            <MasonryPhotoAlbum
              photos={album}
              spacing={8}
              onClick={({ index: photoIndex }) => setIndex(photoIndex)}
            />
            <Lightbox
              open={index >= 0}
              close={() => setIndex(-1)}
              index={index}
              slides={album.map((photo) => ({ src: photo.src, alt: photo.alt }))}
            />
          </div>
        )}
        {live ? (
          <form onSubmit={onUpload} className="mx-auto mt-8 max-w-lg space-y-3 border p-4" style={{ borderColor: `${theme.gold}55` }}>
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="w-full border bg-transparent px-3 py-2 text-sm outline-none" style={{ borderColor: `${theme.gold}88`, color: theme.brown }} />
            <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Caption (optional)" maxLength={140} className="w-full border bg-transparent px-3 py-2 text-sm outline-none" style={{ borderColor: `${theme.gold}88`, color: theme.brown }} />
            <input name="photo" required type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="block w-full text-sm" />
            <button type="submit" disabled={busy} className="w-full py-3 text-sm text-white" style={{ background: theme.cta }}>
              {busy ? "Sending…" : "Send photo"}
            </button>
            {status && <p className="text-sm">{status}</p>}
          </form>
        ) : (
          <p className="mt-6 text-center text-sm opacity-60">Guests upload from the live invitation.</p>
        )}
      </div>
    </section>
  );
}

function readFile(file: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read photo"));
    reader.readAsDataURL(file);
  });
}

function measure(file: Blob) {
  return new Promise<{ width: number; height: number }>((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth || 1200, height: img.naturalHeight || 900 });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      resolve({ width: 1200, height: 900 });
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
}
