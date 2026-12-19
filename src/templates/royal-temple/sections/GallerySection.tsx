"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useInvite } from "@/lib/invite";
import { useReveal } from "@/components/effects/useReveal";

// Four distinct frame personalities — rotated through the gallery
const FRAMES: {
  radius: string;
  aspect: string;
  rotation: number;
  objectPosition: string;
}[] = [
  { radius: "150px 150px 20px 20px", aspect: "3/4",  rotation: -1.5, objectPosition: "50% 20%" },
  { radius: "20px",                  aspect: "3/4",  rotation:  1,   objectPosition: "50% 15%" },
  { radius: "80px 80px 16px 16px",   aspect: "4/5",  rotation: -0.8, objectPosition: "50% 20%" },
  { radius: "20px",                  aspect: "1/1",  rotation:  2,   objectPosition: "50% 30%" },
];

export function GallerySection() {
  const { wedding, t } = useInvite();
  const ref = useReveal<HTMLElement>();
  const all = useMemo(() => wedding.data.gallery || [], [wedding.data.gallery]);
  const items = useMemo(() => all.slice(0, 8), [all]);
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  if (!items.length) return null;

  // Every 5th slot is a featured card spanning 2 columns (index 2 and 6)
  const featured = new Set([2, 6]);

  return (
    <section
      id="gallery"
      ref={ref}
      data-section="gallery"
      className="rt-sec"
      style={{ background: "linear-gradient(180deg,#FFF6E5,#F6EEDB)" }}
    >
      <div className="rt-container">
        <div className="rt-head">
          <p className="rt-hindi text-[var(--kt-gold-text)]">{t("rt.gallery.hi")}</p>
          <p className="rt-eyebrow text-[var(--kt-maroon)]">{t("rt.gallery.eyebrow")}</p>
          <h2 className="rt-h2">{t("rt.gallery.title")}</h2>
        </div>

        <div className="grid grid-cols-2 gap-[var(--rt-card-gap)] pb-4 xl:grid-cols-4">
          {items.map((item, i) => {
            const frame = FRAMES[i % FRAMES.length];
            const isFeatured = featured.has(i);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => { setActive(i); setLightbox(true); }}
                className={`rt-card relative w-full overflow-hidden border-2 border-[#B8801A] bg-[#FFF6E5] p-0 text-left${isFeatured ? " col-span-2 xl:col-span-2" : ""}`}
                style={{
                  borderRadius: frame.radius,
                  aspectRatio: isFeatured ? "16/9" : frame.aspect,
                  boxShadow: "var(--kt-shadow-card)",
                  transform: i === active ? "rotate(0deg)" : `rotate(${frame.rotation}deg)`,
                  transition: "transform .5s var(--kt-ease-out)",
                }}
                aria-label={item.caption || `Photo ${i + 1}`}
              >
                <Image
                  src={item.url}
                  alt={item.caption || ""}
                  fill
                  unoptimized
                  // Eager photos here were fetched before the envelope, far above, had painted.
                  loading="lazy"
                  sizes={isFeatured ? "(max-width:768px) 100vw, 760px" : "(max-width:768px) 260px, 380px"}
                  className="object-cover"
                  style={{ objectPosition: isFeatured ? "50% 30%" : frame.objectPosition }}
                />
                {item.caption && (
                  <span className="pointer-events-none absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent px-3 py-2 text-xs text-white/90 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-col items-center gap-2">
          <p className="rt-caption text-[var(--kt-gold-text)]">
            {String(active + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          </p>
          <p className="rt-lead text-center text-[var(--kt-muted)]">
            {items[active]?.caption}
          </p>
          {all.length > 8 && (
            <button type="button" className="rt-pill-secondary mt-2" onClick={() => setLightbox(true)}>
              {t("rt.gallery.viewAll")}
            </button>
          )}
        </div>
      </div>

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Gallery lightbox"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightbox(false)}
          onKeyDown={(e) => e.key === "Escape" && setLightbox(false)}
        >
          <button
            type="button"
            className="absolute right-4 top-4 min-h-11 min-w-11 text-white"
            onClick={() => setLightbox(false)}
          >
            Close
          </button>
          <Image
            src={items[active]?.url || items[0].url}
            alt={items[active]?.caption || ""}
            width={900}
            height={1200}
            unoptimized
            className="max-h-[85vh] w-auto object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </section>
  );
}
