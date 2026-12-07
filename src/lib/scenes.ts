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
        src: `${RT}/scenes/s1-sky.avif`,
        srcMobile: `${RT}/scenes/s1-sky-m.avif`,
        depth: -0.85,
        anchor: "center",
        z: 0,
        alt: "Dawn sky over the temple",
      }),
      layer({
        src: `${RT}/layers/s1-mist-back.webp`,
        depth: -0.45,
        anchor: "bottom",
        z: 1,
        alt: "",
      }),
      layer({
        src: `${RT}/layers/s1-temple.webp`,
        depth: -0.15,
        anchor: "bottom",
        z: 2,
        alt: "Nagara-style temple with shikhara",
      }),
      layer({
        src: `${RT}/layers/s1-flag.webp`,
        depth: -0.05,
        anchor: "top",
        z: 3,
        alt: "Saffron temple flag",
      }),
      layer({
        src: `${RT}/layers/s1-mist-front.webp`,
        depth: 0.25,
        anchor: "bottom",
        z: 4,
        alt: "",
      }),
      layer({
        src: `${RT}/layers/s1-toran-left.webp`,
        depth: 0.55,
        anchor: "top-left",
        z: 5,
        alt: "Toran garland left",
      }),
      layer({
        src: `${RT}/layers/s1-toran-right.webp`,
        depth: 0.55,
        anchor: "top-right",
        z: 5,
        alt: "Toran garland right",
      }),
      layer({
        src: `${RT}/layers/s1-bell.webp`,
        depth: 0.7,
        anchor: "top-left",
        z: 6,
        alt: "Temple bell",
      }),
      layer({
        src: `${RT}/layers/s1-corner-floral-left.webp`,
        depth: 0.9,
        anchor: "bottom-left",
        z: 7,
        alt: "",
      }),
      layer({
        src: `${RT}/layers/s1-corner-floral-right.webp`,
        depth: 0.9,
        anchor: "bottom-right",
        z: 7,
        alt: "",
      }),
    ],
  },
  {
    id: "approach",
    pin: true,
    durationVh: 180,
    layers: [
      layer({
        src: `${RT}/scenes/s2-approach.avif`,
        srcMobile: `${RT}/scenes/s2-approach-m.avif`,
        depth: -0.4,
        anchor: "center",
        z: 0,
        alt: "Temple courtyard approach",
      }),
      layer({
        src: `${RT}/layers/s2-couple.webp`,
        depth: 0.35,
        anchor: "bottom",
        z: 2,
        alt: "Bride and groom walking toward the temple",
      }),
    ],
  },
  {
    id: "invitation",
    pin: true,
    durationVh: 160,
    layers: [
      layer({
        src: `${RT}/layers/s3-jharokha-frame.webp`,
        depth: 0.1,
        anchor: "center",
        z: 2,
        alt: "Carved jharokha arch frame",
      }),
      layer({
        src: `${RT}/layers/s3-ganesh-lineart.svg`,
        depth: 0,
        anchor: "center",
        z: 3,
        alt: "Ganesha line art",
      }),
    ],
  },
  {
    id: "celebrations",
    pin: true,
    durationVh: 120,
    layers: [
      layer({
        src: `${RT}/scenes/s4-garden-pavilion.avif`,
        srcMobile: `${RT}/scenes/s4-garden-pavilion-m.avif`,
        depth: -0.35,
        anchor: "center",
        z: 0,
        alt: "Garden pavilion",
      }),
      layer({
        src: `${RT}/layers/s4-peacock-left.webp`,
        depth: 0.4,
        anchor: "left",
        z: 2,
        alt: "Peacock",
      }),
      layer({
        src: `${RT}/layers/s4-peacock-right.webp`,
        depth: 0.4,
        anchor: "right",
        z: 2,
        alt: "Peacock",
      }),
    ],
  },
  {
    id: "mandap",
    pin: true,
    durationVh: 140,
    layers: [
      layer({
        src: `${RT}/layers/s5-mandap.webp`,
        depth: -0.1,
        anchor: "center",
        z: 1,
        alt: "Floral mandap with red and gold drapes",
      }),
    ],
  },
  {
    id: "lotus-pond",
    pin: true,
    durationVh: 140,
    layers: [
      layer({
        src: `${RT}/scenes/s6-lotus-pond.avif`,
        srcMobile: `${RT}/scenes/s6-lotus-pond-m.avif`,
        depth: -0.5,
        anchor: "center",
        z: 0,
        alt: "Lotus pond at dusk",
      }),
      layer({
        src: `${RT}/layers/s6-elephant.webp`,
        depth: 0.15,
        anchor: "center",
        z: 2,
        alt: "Decorated elephant",
      }),
      layer({
        src: `${RT}/layers/s6-lotus-fg.webp`,
        depth: 0.75,
        anchor: "bottom",
        z: 4,
        alt: "",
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
