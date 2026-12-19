import * as THREE from "three";

/** What the shared invitation shell expects from any 3D world. */
export type SceneApi = {
  /** The guest's opening gesture. */
  open: () => void;
  /** Travel to a chapter. `final` marks the last (RSVP) chapter. */
  goTo: (stop: number, final: boolean) => void;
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
export function createStage(host: HTMLElement, seed: number, sky: string[]) {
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

  function resize() {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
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
    let last = performance.now();
    let id = 0;
    const frame = (now: number) => {
      id = requestAnimationFrame(frame);
      const delta = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += delta;
      stop += (target - stop) * (still ? 1 : Math.min(1, delta * 1.5));
      update({ time: still ? 0 : time, delta, stop, opened: openedAt < 0 ? -1 : time - openedAt, final });
      renderer.render(scene, camera);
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
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      },
    };
  }

  return { scene, camera, random, paint, solid, mesh, glow, scatter, run, still };
}

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
