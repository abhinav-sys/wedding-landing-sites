"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useInvite } from "@/lib/invite";
import { useReveal } from "@/components/effects/useReveal";

export function GallerySection() {
  const { wedding, t } = useInvite();
  const ref = useReveal<HTMLElement>();
  const all = useMemo(() => wedding.data.gallery || [], [wedding.data.gallery]);
  const items = useMemo(() => all.slice(0, 8), [all]);
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  if (!items.length) return null;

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
        {items.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setActive(i);
              setLightbox(true);
            }}
            className="rt-card relative aspect-[3/4] w-full overflow-hidden border-2 border-[#B8801A] bg-[#FFF6E5] p-0 text-left"
            style={{
              borderRadius: i % 2 === 0 ? "130px 130px 20px 20px" : "20px",
              boxShadow: "var(--kt-shadow-card)",
              transform: i === active ? "rotate(0deg)" : `rotate(${i % 2 ? 1.5 : -1.5}deg)`,
              transition: "transform .5s var(--kt-ease-out)",
            }}
            aria-label={item.caption || `Photo ${i + 1}`}
          >
            <Image
              src={item.url}
              alt={item.caption || ""}
              fill
              unoptimized
              loading="lazy"
              sizes="(max-width:768px) 260px, 380px"
              className="object-cover"
            />
          </button>
        ))}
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
