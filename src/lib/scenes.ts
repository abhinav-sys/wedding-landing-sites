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

/** Optional motion/layout group used by custom cinematic scenes. */
export type LayerGroup = "s1" | "s2" | "bg" | "frame" | "peacock-left" | "peacock-right";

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
   */
  refW: number;
  refH: number;
  refWMobile?: number;
  refHMobile?: number;
  group?: LayerGroup;
};

export type ProtectedRect = {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

export type SceneConfig = {
  id: string;
  layers: SceneLayer[];
  pin: boolean;
  durationVh: number;
  protectedRects?: ProtectedRect[];
};

function clampDepth(depth: number): number {
  return Math.max(-1, Math.min(1, depth));
}

function layer(
  partial: Omit<SceneLayer, "depth"> & { depth: number },
): SceneLayer {
  return { ...partial, depth: clampDepth(partial.depth) };
}

const s1DollyLayers: SceneLayer[] = [
  layer({
    src: `${RT}/scenes/s1-sky-2560w.avif`,
    srcMobile: `${RT}/scenes/s1-sky-m-640w.avif`,
    depth: 0.05,
    anchor: "center",
    z: 0,
    alt: "Dawn sky over the temple",
    refW: 2560,
    refH: 1440,
    refWMobile: 640,
    refHMobile: 1138,
    group: "s1",
  }),
  layer({
    src: `${RT}/layers/s1-mist-back-2560w.avif`,
    srcMobile: `${RT}/layers/s1-mist-back-640w.avif`,
    depth: 0.15,
    anchor: "bottom",
    z: 1,
    alt: "Mist behind the temple",
    refW: 2560,
    refH: 520,
    refWMobile: 640,
    refHMobile: 130,
    group: "s1",
  }),
  layer({
    src: `${RT}/layers/s1-temple-1100w.avif`,
    srcMobile: `${RT}/layers/s1-temple-540w.avif`,
    depth: 0.25,
    anchor: "bottom",
    z: 2,
    alt: "Nagara-style temple with shikhara",
    refW: 1100,
    refH: 829,
    refWMobile: 540,
    refHMobile: 407,
    group: "s1",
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
    group: "s1",
  }),
  layer({
    src: `${RT}/layers/s1-mist-front-2560w.avif`,
    srcMobile: `${RT}/layers/s1-mist-front-640w.avif`,
    depth: 0.5,
    anchor: "bottom",
    z: 4,
    alt: "Mist in front of the temple",
    refW: 2560,
    refH: 894,
    refWMobile: 640,
    refHMobile: 223,
    group: "s1",
  }),
  layer({
    src: `${RT}/layers/s1-fg-left-900w.avif`,
    srcMobile: `${RT}/layers/s1-fg-left-640w.avif`,
    depth: 0.8,
    anchor: "bottom-left",
    z: 5,
    alt: "Foreground floral urn left",
    refW: 900,
    refH: 632,
    refWMobile: 500,
    refHMobile: 351,
    group: "s1",
  }),
  layer({
    src: `${RT}/layers/s1-fg-right-900w.avif`,
    srcMobile: `${RT}/layers/s1-fg-right-640w.avif`,
    depth: 0.8,
    anchor: "bottom-right",
    z: 5,
    alt: "Foreground floral urn right",
    refW: 900,
    refH: 625,
    refWMobile: 500,
    refHMobile: 347,
    group: "s1",
  }),
  layer({
    src: `${RT}/layers/s1-toran-left-380w.avif`,
    srcMobile: `${RT}/layers/s1-toran-left-640w.avif`,
    depth: 0.9,
    anchor: "top-left",
    z: 6,
    alt: "Marigold toran left",
    refW: 380,
    refH: 922,
    refWMobile: 240,
    refHMobile: 190,
    group: "s1",
  }),
  layer({
    src: `${RT}/layers/s1-toran-right-380w.avif`,
    srcMobile: `${RT}/layers/s1-toran-right-640w.avif`,
    depth: 0.9,
    anchor: "top-right",
    z: 6,
    alt: "Marigold toran right",
    refW: 380,
    refH: 971,
    refWMobile: 240,
    refHMobile: 190,
    group: "s1",
  }),
];

/** Flagship scroll scenes for royal-temple (Approach owns s1→s2 dolly; no separate darshan-sky pin). */
export const ROYAL_TEMPLE_SCENES: SceneConfig[] = [
  {
    id: "approach",
    pin: true,
    durationVh: 190,
    protectedRects: [
      { label: "temple-spire", x: 32, y: 54, w: 36, h: 46 },
    ],
    layers: [
      ...s1DollyLayers,
      layer({
        src: `${RT}/scenes/s2-approach-2560w.avif`,
        srcMobile: `${RT}/scenes/s2-approach-m-1080w.avif`,
        depth: 0.1,
        anchor: "center",
        z: 10,
        alt: "Temple courtyard approach",
        refW: 2560,
        refH: 1440,
        refWMobile: 1080,
        refHMobile: 1920,
        group: "s2",
      }),
      layer({
        src: `${RT}/layers/s2-couple-700w.avif`,
        srcMobile: `${RT}/layers/s2-couple-520w.avif`,
        depth: 0.4,
        anchor: "bottom",
        z: 12,
        alt: "Bride and groom walking toward the temple",
        refW: 700,
        refH: 926,
        refWMobile: 520,
        refHMobile: 688,
        group: "s2",
      }),
      layer({
        src: `${RT}/layers/s1-mist-front-2560w.avif`,
        srcMobile: `${RT}/layers/s1-mist-front-1080w.avif`,
        depth: 0.5,
        anchor: "bottom",
        z: 11,
        alt: "Approach mist",
        refW: 2560,
        refH: 894,
        refWMobile: 1080,
        refHMobile: 377,
        group: "s2",
      }),
    ],
  },
  {
    id: "invitation",
    pin: true,
    durationVh: 130,
    protectedRects: [
      { label: "jharokha-crown", x: 30, y: 0, w: 40, h: 14 },
    ],
    layers: [
      layer({
        src: `${RT}/scenes/s4-garden-pavilion-2560w.avif`,
        srcMobile: `${RT}/scenes/s4-garden-pavilion-m-1080w.avif`,
        depth: 0.1,
        anchor: "center",
        z: 0,
        alt: "Soft garden behind the invitation",
        refW: 2560,
        refH: 1440,
        refWMobile: 1080,
        refHMobile: 1920,
        group: "bg",
      }),
      layer({
        src: `${RT}/layers/s3-jharokha-frame-2560w.avif`,
        srcMobile: `${RT}/layers/s3-jharokha-frame-m-1080w.avif`,
        depth: 1.0,
        anchor: "center",
        z: 4,
        alt: "Carved jharokha arch frame",
        refW: 2513,
        refH: 1440,
        refWMobile: 1080,
        refHMobile: 1920,
        group: "frame",
      }),
    ],
  },
  {
    id: "celebrations",
    pin: true,
    durationVh: 100,
    protectedRects: [
      { label: "pavilion-dome", x: 26, y: 34, w: 48, h: 46 },
    ],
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
        group: "bg",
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
        group: "peacock-left",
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
        group: "peacock-right",
      }),
    ],
  },
  {
    id: "mandap",
    pin: true,
    durationVh: 120,
    protectedRects: [
      { label: "mandap-dome", x: 24, y: 40, w: 52, h: 56 },
    ],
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
    durationVh: 120,
    protectedRects: [
      { label: "elephant-headdress", x: 36, y: 54, w: 36, h: 42 },
    ],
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
