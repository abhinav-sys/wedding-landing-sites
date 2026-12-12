import { preload } from "react-dom";

/** Preload the royal-temple hero sky and temple plates without JSX `<link>` hydration drift. */
export function preloadRoyalTempleHero(): void {
  preload("/templates/royal-temple/scenes/s1-sky-m-640w.avif", {
    as: "image",
    imageSrcSet: "/templates/royal-temple/scenes/s1-sky-m-640w.avif 640w",
    imageSizes: "390px",
    media: "(max-width: 1200px)",
  });
  preload("/templates/royal-temple/layers/s1-temple-540w.avif", {
    as: "image",
    imageSrcSet: "/templates/royal-temple/layers/s1-temple-540w.avif 540w",
    imageSizes: "400px",
    media: "(max-width: 1200px)",
  });
  preload("/templates/royal-temple/scenes/s1-sky-2560w.avif", {
    as: "image",
    imageSrcSet:
      "/templates/royal-temple/scenes/s1-sky-1080w.avif 1080w, /templates/royal-temple/scenes/s1-sky-2560w.avif 2560w",
    imageSizes: "100vw",
    media: "(min-width: 1201px)",
  });
  preload("/templates/royal-temple/layers/s1-temple-1100w.avif", {
    as: "image",
    imageSrcSet:
      "/templates/royal-temple/layers/s1-temple-820w.avif 820w, /templates/royal-temple/layers/s1-temple-1100w.avif 1100w",
    imageSizes: "42vw",
    media: "(min-width: 1201px)",
  });
}
