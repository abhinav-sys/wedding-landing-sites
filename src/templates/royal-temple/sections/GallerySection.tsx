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
      className="scroll-mt-28 px-0 pt-28 pb-10 sm:pt-32 sm:pb-16"
      style={{ background: "linear-gradient(180deg,#FFF6E5,#F6EEDB)" }}
    >
      <div className="px-4 text-center">
        <p className="rt-hindi text-[14px] text-[var(--kt-gold-text)]">{t("rt.gallery.hi")}</p>
        <p className="rt-eyebrow mt-1 text-[var(--kt-maroon)]">{t("rt.gallery.eyebrow")}</p>
        <h2 className="rt-h2 mt-3">{t("rt.gallery.title")}</h2>
      </div>

      <div
        className="mt-8 grid grid-cols-2 gap-3.5 px-4 pb-4 xl:mx-auto xl:max-w-[1200px] xl:grid-cols-4 xl:gap-6 xl:px-20"
      >
        {items.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setActive(i);
              setLightbox(true);
            }}
            className="relative aspect-[3/4] w-full overflow-hidden border-2 border-[#B8801A] bg-[#FFF6E5]"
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

      <div className="mt-2 flex flex-col items-center gap-2 px-4">
        <p
          className="text-[12px] tracking-[0.18em] text-[var(--kt-gold-text)] xl:text-[13px]"
          style={{ fontFamily: "var(--font-cinzel-label), serif" }}
        >
          {String(active + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
        </p>
        <p
          className="max-w-[280px] text-center text-[15px] italic text-[var(--kt-muted)]"
          style={{ fontFamily: "var(--font-cormorant), serif" }}
        >
          {items[active]?.caption}
        </p>
        {all.length > 8 && (
          <button type="button" className="rt-pill-secondary mt-2" onClick={() => setLightbox(true)}>
            {t("rt.gallery.viewAll")}
          </button>
        )}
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
