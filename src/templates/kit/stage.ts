import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

/** What the shared invitation shell expects from any 3D world. */
export type SceneApi = {
  /** The guest's opening gesture. */
  open: () => void;
  /** Travel to a chapter. `final` marks the last (RSVP) chapter. */
  goTo: (stop: number, final: boolean) => void;
  /** Optional: what each chapter is, so a world can dress a place for it. */
  rooms?: (chapters: string[]) => void;
  dispose: () => void;
};

export type Frame = {
  time: number;
  delta: number;
  /** Eased chapter position. */
  stop: number;
  /** Seconds since the guest opened the invitation, or -1. */
  opened: number;
  final: boolean;
};

/** Renderer, sky, helpers and loop shared by the scenes; each scene only builds its world. */
export function createStage(host: HTMLElement, seed: number, sky: string[], bloom = 0.55) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);

  let state = seed;
  const random = () => (state = (state * 48271) % 2147483647) / 2147483647;

  const textures: THREE.Texture[] = [];
  function paint(width: number, height: number, draw: (c: CanvasRenderingContext2D) => void) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext("2d")!);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    textures.push(texture);
    return texture;
  }
  scene.background = paint(4, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    sky.forEach((colour, i) => g.addColorStop(i / (sky.length - 1), colour));
    c.fillStyle = g;
    c.fillRect(0, 0, 4, 512);
  });
  const halo = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,255,.55)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });

  const solid = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });

  function mesh(
    geometry: THREE.BufferGeometry, material: THREE.Material,
    x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, parent: THREE.Object3D = scene,
  ) {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    parent.add(m);
    return m;
  }

  function glow(color: number, size: number, parent: THREE.Object3D = scene) {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: halo, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }),
    );
    sprite.scale.setScalar(size);
    parent.add(sprite);
    return sprite;
  }

  /** `count` copies of one shape, positioned by the callback. */
  function scatter(
    geometry: THREE.BufferGeometry, material: THREE.Material, count: number,
    place: (dummy: THREE.Object3D, i: number) => THREE.Color | void,
    parent: THREE.Object3D = scene,
  ) {
    const instances = new THREE.InstancedMesh(geometry, material, count);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      dummy.scale.setScalar(1);
      dummy.rotation.set(0, 0, 0);
      const colour = place(dummy, i);
      dummy.updateMatrix();
      instances.setMatrixAt(i, dummy.matrix);
      if (colour) instances.setColorAt(i, colour);
    }
    parent.add(instances);
    return instances;
  }

  const updaters: ((frame: Frame) => void)[] = [];

  /** Blossoms tumbling past the guest. They ride with the camera, so every view has them. */
  function petals(colours: number[], count = 70) {
    const shape = new THREE.CircleGeometry(0.05, 6);
    shape.scale(1, 0.65, 1);
    const tints = colours.map((c) => new THREE.Color(c));
    const items = Array.from({ length: count }, () => ({
      x: (random() - 0.5) * 9, y: random() * 10, z: -3 - random() * 7, v: 0.25 + random() * 0.5, phase: random() * 6,
    }));
    scene.add(camera);
    const cloud = scatter(shape, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }), count, (_, i) => tints[i % tints.length], camera);
    cloud.frustumCulled = false;
    const dummy = new THREE.Object3D();
    updaters.push(({ time }) => {
      items.forEach((p, i) => {
        dummy.position.set(p.x + Math.sin(time * 0.7 + p.phase) * 0.5, 5 - ((time * p.v + p.y) % 10), p.z);
        dummy.rotation.set(time * p.v * 3 + p.phase, p.phase, time + p.phase);
        dummy.updateMatrix();
        cloud.setMatrixAt(i, dummy.matrix);
      });
      cloud.instanceMatrix.needsUpdate = true;
    });
  }

  /** A string of marigolds sagging between two points. */
  function garland(
    from: THREE.Vector3, to: THREE.Vector3, sag: number, parent: THREE.Object3D = scene,
    colours = [0xf59a1b, 0xffc83d, 0xf59a1b, 0xfff1d0],
  ) {
    const middle = from.clone().lerp(to, 0.5);
    middle.y -= sag * 2;
    const curve = new THREE.QuadraticBezierCurve3(from, middle, to);
    const tints = colours.map((c) => new THREE.Color(c));
    const count = Math.max(8, Math.round(curve.getLength() / 0.13));
    scatter(
      new THREE.IcosahedronGeometry(0.085, 0), solid(0xffffff, { emissive: 0x4a2600 }), count,
      (d, i) => {
        d.position.copy(curve.getPoint(i / (count - 1)));
        return tints[i % tints.length];
      },
      parent,
    );
  }

  function stars(count = 300) {
    scatter(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: 0xfff1d0, fog: false }), count, (d) => {
      const a = random() * Math.PI * 2;
      d.position.set(Math.cos(a) * 80, 12 + random() * 50, Math.sin(a) * 80);
      d.scale.setScalar(0.06 + random() * 0.1);
    });
  }

  // Bloom is skipped on low-core phones, where it costs more than it adds.
  let composer: EffectComposer | null = null;
  if (bloom > 0 && (navigator.hardwareConcurrency || 8) > 4) {
    composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { samples: 4, type: THREE.HalfFloatType }));
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), bloom, 0.5, 0.72));
    composer.addPass(new OutputPass());
  }

  function resize() {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    composer?.setPixelRatio(renderer.getPixelRatio());
    composer?.setSize(width, height);
    camera.aspect = width / height;
    // Portrait phones need a taller field of view to keep the world in frame.
    camera.fov = camera.aspect < 1 ? 74 : 55;
    camera.updateProjectionMatrix();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  /** Start the loop and return the controls the invitation shell uses. */
  function run(update: (frame: Frame) => void): SceneApi {
    let target = 0;
    let stop = 0;
    let openedAt = -1;
    let final = false;
    let time = 0;
    let lift = 0;
    let last = performance.now();
    let id = 0;
    const frame = (now: number) => {
      id = requestAnimationFrame(frame);
      const delta = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += delta;
      stop += (target - stop) * (still ? 1 : Math.min(1, delta * 1.5));
      const state: Frame = { time: still ? 0 : time, delta, stop, opened: openedAt < 0 ? -1 : time - openedAt, final };
      update(state);
      // On a phone the cards cover the lower screen (the cover card the upper one),
      // so slide the picture into the part the guest can actually see.
      const want = camera.aspect < 1 ? (openedAt < 0 ? -0.12 : 0.2) : 0;
      lift += (want - lift) * (still ? 1 : Math.min(1, delta * 2));
      const { clientWidth: w, clientHeight: h } = host;
      if (w && h) camera.setViewOffset(w, h, 0, Math.round(h * lift), w, h);
      updaters.forEach((each) => each(state));
      if (composer) composer.render(delta);
      else renderer.render(scene, camera);
    };
    id = requestAnimationFrame(frame);
    return {
      open: () => {
        if (openedAt < 0) openedAt = time;
      },
      goTo: (next, isFinal) => {
        target = next;
        final = isFinal;
      },
      dispose: () => {
        cancelAnimationFrame(id);
        observer.disconnect();
        scene.traverse((object) => {
          const item = object as THREE.Mesh;
          item.geometry?.dispose();
          const material = item.material as THREE.Material | THREE.Material[] | undefined;
          (Array.isArray(material) ? material : material ? [material] : []).forEach((m) => m.dispose());
        });
        textures.forEach((t) => t.dispose());
        composer?.passes.forEach((pass) => pass.dispose());
        composer?.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      },
    };
  }

  return { scene, camera, renderer, random, paint, solid, mesh, glow, scatter, petals, garland, stars, run, still };
}

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
