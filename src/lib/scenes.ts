const RT = "/templates/royal-temple";

export type LayerAnchor =
  | "center"
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

export type SceneLayer = {
  src: string;
  srcMobile?: string;
  /** Parallax depth from -1 (far) to 1 (near). */
  depth: number;
  anchor: LayerAnchor;
  z: number;
  alt: string;
  /**
   * Reference render size (in px) on the template's reference viewports:
   * - desktop: 2560x1440
   * - mobile: 1080x1920
   *
   * The cinematic renderer scales these based on current viewport width.
   */
  refW: number;
  refH: number;
  refWMobile?: number;
  refHMobile?: number;
};

export type SceneConfig = {
  id: string;
  layers: SceneLayer[];
  pin: boolean;
  durationVh: number;
};

function clampDepth(depth: number): number {
  return Math.max(-1, Math.min(1, depth));
}

function layer(
  partial: Omit<SceneLayer, "depth"> & { depth: number },
): SceneLayer {
  return { ...partial, depth: clampDepth(partial.depth) };
}

/** Flagship scroll scenes for royal-temple (wired by cinematic engine in P2). */
export const ROYAL_TEMPLE_SCENES: SceneConfig[] = [
  {
    id: "darshan-sky",
    pin: true,
    durationVh: 160,
    layers: [
      layer({
        src: `${RT}/scenes/s1-sky-2560w.avif`,
        srcMobile: `${RT}/scenes/s1-sky-m-1080w.avif`,
        depth: 0.05,
        anchor: "center",
        z: 0,
        alt: "Dawn sky over the temple",
        refW: 2560,
        refH: 1440,
        refWMobile: 1080,
        refHMobile: 1920,
      }),
      layer({
        src: `${RT}/layers/s1-mist-back-2560w.avif`,
        srcMobile: `${RT}/layers/s1-mist-back-1080w.avif`,
        depth: 0.15,
        anchor: "bottom",
        z: 1,
        alt: "Mist behind the temple",
        refW: 2560,
        refH: 520,
        refWMobile: 1080,
        refHMobile: 219,
      }),
      layer({
        src: `${RT}/layers/s1-temple-1100w.avif`,
        srcMobile: `${RT}/layers/s1-temple-820w.avif`,
        depth: 0.25,
        anchor: "bottom",
        z: 2,
        alt: "Nagara-style temple with shikhara",
        refW: 1100,
        refH: 829,
        refWMobile: 820,
        refHMobile: 618,
      }),
      layer({
        src: `${RT}/layers/s1-flag-200w.avif`,
        srcMobile: `${RT}/layers/s1-flag-160w.avif`,
        depth: 0.25,
        anchor: "top",
        z: 3,
        alt: "Saffron temple flag",
        refW: 200,
        refH: 232,
        refWMobile: 160,
        refHMobile: 186,
      }),
      layer({
        src: `${RT}/layers/s1-mist-front-2560w.avif`,
        srcMobile: `${RT}/layers/s1-mist-front-1080w.avif`,
        depth: 0.5,
        anchor: "bottom",
        z: 4,
        alt: "Mist in front of the temple",
        refW: 2560,
        refH: 894,
        refWMobile: 1080,
        refHMobile: 377,
      }),
      layer({
        src: `${RT}/layers/s1-fg-left-900w.avif`,
        srcMobile: `${RT}/layers/s1-fg-left-500w.avif`,
        depth: 0.8,
        anchor: "bottom-left",
        z: 5,
        alt: "Foreground floral garland left",
        refW: 900,
        refH: 632,
        refWMobile: 500,
        refHMobile: 351,
      }),
      layer({
        src: `${RT}/layers/s1-fg-right-900w.avif`,
        srcMobile: `${RT}/layers/s1-fg-right-500w.avif`,
        depth: 0.8,
        anchor: "bottom-right",
        z: 5,
        alt: "Foreground floral garland right",
        refW: 900,
        refH: 625,
        refWMobile: 500,
        refHMobile: 347,
      }),
      layer({
        src: `${RT}/layers/s1-toran-left-380w.avif`,
        srcMobile: `${RT}/layers/s1-toran-left-240w.avif`,
        depth: 0.9,
        anchor: "top-left",
        z: 6,
        alt: "Marigold toran left",
        refW: 380,
        refH: 922,
        refWMobile: 240,
        refHMobile: 582,
      }),
      layer({
        src: `${RT}/layers/s1-toran-right-380w.avif`,
        srcMobile: `${RT}/layers/s1-toran-right-240w.avif`,
        depth: 0.9,
        anchor: "top-right",
        z: 6,
        alt: "Marigold toran right",
        refW: 380,
        refH: 971,
        refWMobile: 240,
        refHMobile: 613,
      }),
      layer({
        src: `${RT}/layers/s1-bell-150w.avif`,
        srcMobile: `${RT}/layers/s1-bell-100w.avif`,
        depth: 0.9,
        anchor: "top-left",
        z: 7,
        alt: "Temple bell",
        refW: 150,
        refH: 482,
        refWMobile: 100,
        refHMobile: 321,
      }),
      layer({
        src: `${RT}/layers/s1-corner-floral-left-500w.avif`,
        srcMobile: `${RT}/layers/s1-corner-floral-left-340w.avif`,
        depth: 0.9,
        anchor: "bottom-left",
        z: 8,
        alt: "Corner floral left",
        refW: 500,
        refH: 637,
        refWMobile: 340,
        refHMobile: 433,
      }),
      layer({
        src: `${RT}/layers/s1-corner-floral-right-500w.avif`,
        srcMobile: `${RT}/layers/s1-corner-floral-right-340w.avif`,
        depth: 0.9,
        anchor: "bottom-right",
        z: 8,
        alt: "Corner floral right",
        refW: 500,
        refH: 633,
        refWMobile: 340,
        refHMobile: 430,
      }),
    ],
  },
  {
    id: "approach",
    pin: true,
    durationVh: 180,
    layers: [
      layer({
        src: `${RT}/scenes/s2-approach-2560w.avif`,
        srcMobile: `${RT}/scenes/s2-approach-m-1080w.avif`,
        depth: 0.1,
        anchor: "center",
        z: 0,
        alt: "Temple courtyard approach",
        refW: 2560,
        refH: 1440,
        refWMobile: 1080,
        refHMobile: 1920,
      }),
      layer({
        src: `${RT}/layers/s2-couple-700w.avif`,
        srcMobile: `${RT}/layers/s2-couple-520w.avif`,
        depth: 0.4,
        anchor: "bottom",
        z: 2,
        alt: "Bride and groom walking toward the temple",
        refW: 700,
        refH: 926,
        refWMobile: 520,
        refHMobile: 688,
      }),
    ],
  },
  {
    id: "invitation",
    pin: true,
    durationVh: 160,
    layers: [
      layer({
        src: `${RT}/layers/s3-jharokha-frame-2560w.avif`,
        srcMobile: `${RT}/layers/s3-jharokha-frame-m-1080w.avif`,
        depth: 1.0,
        anchor: "center",
        z: 2,
        alt: "Carved jharokha arch frame",
        refW: 2513,
        refH: 1440,
        refWMobile: 1080,
        refHMobile: 1920,
      }),
      layer({
        src: `${RT}/layers/s3-ganesh-lineart.svg`,
        depth: 0,
        anchor: "center",
        z: 3,
        alt: "Ganesha line art",
        refW: 1186,
        refH: 1760,
      }),
    ],
  },
  {
    id: "celebrations",
    pin: true,
    durationVh: 120,
    layers: [
      layer({
        src: `${RT}/scenes/s4-garden-pavilion-2560w.avif`,
        srcMobile: `${RT}/scenes/s4-garden-pavilion-m-1080w.avif`,
        depth: 0.1,
        anchor: "center",
        z: 0,
        alt: "Garden pavilion",
        refW: 2560,
        refH: 1440,
        refWMobile: 1080,
        refHMobile: 1920,
      }),
      layer({
        src: `${RT}/layers/s4-peacock-left-800w.avif`,
        srcMobile: `${RT}/layers/s4-peacock-left-500w.avif`,
        depth: 0.6,
        anchor: "left",
        z: 2,
        alt: "Peacock",
        refW: 800,
        refH: 499,
        refWMobile: 500,
        refHMobile: 312,
      }),
      layer({
        src: `${RT}/layers/s4-peacock-right-600w.avif`,
        srcMobile: `${RT}/layers/s4-peacock-right-440w.avif`,
        depth: 0.6,
        anchor: "right",
        z: 2,
        alt: "Peacock",
        refW: 600,
        refH: 606,
        refWMobile: 440,
        refHMobile: 445,
      }),
    ],
  },
  {
    id: "mandap",
    pin: true,
    durationVh: 140,
    layers: [
      layer({
        src: `${RT}/scenes/s5-courtyard-2560w.avif`,
        srcMobile: `${RT}/scenes/s5-courtyard-m-1080w.avif`,
        depth: 0.1,
        anchor: "center",
        z: 1,
        alt: "Courtyard placeholder under mandap",
        refW: 2560,
        refH: 1440,
        refWMobile: 1080,
        refHMobile: 1920,
      }),
      layer({
        src: `${RT}/layers/s5-mandap-1200w.avif`,
        srcMobile: `${RT}/layers/s5-mandap-800w.avif`,
        depth: 0.35,
        anchor: "center",
        z: 2,
        alt: "Floral mandap with red and gold drapes",
        refW: 1200,
        refH: 1116,
        refWMobile: 800,
        refHMobile: 744,
      }),
      layer({
        src: `${RT}/layers/s5-drape-left-600w.avif`,
        srcMobile: `${RT}/layers/s5-drape-left-500w.avif`,
        depth: 0.95,
        anchor: "left",
        z: 3,
        alt: "Mandap drape left",
        refW: 600,
        refH: 1338,
        refWMobile: 500,
        refHMobile: 1115,
      }),
      layer({
        src: `${RT}/layers/s5-drape-right-600w.avif`,
        srcMobile: `${RT}/layers/s5-drape-right-500w.avif`,
        depth: 0.95,
        anchor: "right",
        z: 3,
        alt: "Mandap drape right",
        refW: 600,
        refH: 1461,
        refWMobile: 500,
        refHMobile: 1218,
      }),
    ],
  },
  {
    id: "lotus-pond",
    pin: true,
    durationVh: 140,
    layers: [
      layer({
        src: `${RT}/scenes/s6-lotus-pond-2560w.avif`,
        srcMobile: `${RT}/scenes/s6-lotus-pond-m-1080w.avif`,
        depth: 0.1,
        anchor: "center",
        z: 0,
        alt: "Lotus pond at dusk",
        refW: 2560,
        refH: 1440,
        refWMobile: 1080,
        refHMobile: 1920,
      }),
      layer({
        src: `${RT}/layers/s6-elephant-800w.avif`,
        srcMobile: `${RT}/layers/s6-elephant-480w.avif`,
        depth: 0.45,
        anchor: "center",
        z: 2,
        alt: "Decorated elephant",
        refW: 800,
        refH: 693,
        refWMobile: 480,
        refHMobile: 416,
      }),
      layer({
        src: `${RT}/layers/s6-lotus-fg-2560w.avif`,
        srcMobile: `${RT}/layers/s6-lotus-fg-1500w.avif`,
        depth: 0.9,
        anchor: "bottom",
        z: 4,
        alt: "Lotus foreground",
        refW: 2560,
        refH: 697,
        refWMobile: 1500,
        refHMobile: 408,
      }),
    ],
  },
];

export const TEMPLATE_SCENES: Partial<Record<string, SceneConfig[]>> = {
  "royal-temple": ROYAL_TEMPLE_SCENES,
};

export function getScenesForTemplate(templateId: string): SceneConfig[] | undefined {
  return TEMPLATE_SCENES[templateId];
}
