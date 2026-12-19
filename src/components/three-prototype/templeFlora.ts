import * as THREE from "three";
import type { createStage } from "./stage";

type World = ReturnType<typeof createStage>;

const { sin, cos, pow, PI } = Math;
const TAU = PI * 2;

/**
 * Builds a rose/marigold petal as a curved parametric surface (a lens that
 * cups toward its tip), then a five-petal blossom from five rotated copies
 * around a gold bead center — the "paper flower" trick that makes a
 * procedural flower read as a flower instead of a spiky ball.
 */
export function buildFlora(world: World) {
  const { THREE: T, group, put, material } = world;

  const petalGeo = new T.BufferGeometry();
  {
    const rows = 7;
    const cols = 6;
    const pos: number[] = [];
    const idx: number[] = [];
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= cols; i++) {
        const v = j / rows; // 0 base -> 1 tip
        const u = i / cols - 0.5; // -0.5 .. 0.5 across
        const taper = pow(sin(PI * v), 0.65);
        const x = u * 0.9 * taper;
        const y = v * 1.0;
        const cup = 0.22 * taper * (1 - 4 * u * u);
        pos.push(x, y, cup);
        if (i && j) {
          const k = j * (cols + 1) + i;
          idx.push(k - cols - 2, k - cols - 1, k, k - cols - 2, k, k - 1);
        }
      }
    }
    petalGeo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    petalGeo.setIndex(idx);
    petalGeo.computeVertexNormals();
  }

  const beadGeo = new T.SphereGeometry(1, 8, 6);

  function flower(
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    size: number,
    petalColor: THREE.ColorRepresentation,
    centerColor: THREE.ColorRepresentation = 0xe9b65e,
  ) {
    const blossom = group(parent, x, y, z);
    blossom.scale.setScalar(size);
    blossom.rotation.y = Math.random() * TAU;
    for (let k = 0; k < 5; k++) {
      const petal = put(blossom, petalGeo, petalColor);
      petal.rotation.z = (k / 5) * TAU;
      petal.rotateY(0.18);
    }
    put(blossom, beadGeo, material(centerColor, 0.5), 0, 0.08, 0, 0.16);
    return blossom;
  }

  /** A loose cluster of small flowers — a quick "garland sprig" unit. */
  function sprig(
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    scale: number,
    palette: THREE.ColorRepresentation[],
    rnd: () => number,
  ) {
    const g = group(parent, x, y, z);
    for (let j = 0; j < 3; j++) {
      const a = (j / 3) * TAU;
      flower(
        g,
        0.4 * scale * sin(a),
        0.3 * scale * cos(a),
        0.25 * scale * (rnd() - 0.5),
        scale * (0.7 + rnd() * 0.5),
        palette[j % palette.length],
      );
    }
    return g;
  }

  return { flower, sprig, petalGeo, beadGeo };
}
