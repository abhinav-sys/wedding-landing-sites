import * as THREE from "three";

export type Stage = ReturnType<typeof createStage>;

/**
 * Shared procedural-3D "stage" rig: renderer with filmic tone mapping (the
 * single biggest lever for a "premium" vs. "flat default-Three.js" look),
 * a material cache, reusable primitive geometries, and a couple of small
 * builder helpers so scene files stay about composition, not boilerplate.
 */
export function createStage(host: HTMLDivElement, colors: string[], seed: number) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { antialias: true }) ?? undefined;
  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 90);
  camera.position.set(0, 1.7, 7.6);

  let s = seed >>> 0;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };

  const bg = document.createElement("canvas");
  bg.width = 8;
  bg.height = 512;
  const ctx = bg.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 8, 512);
  const sky = new THREE.CanvasTexture(bg);
  sky.colorSpace = THREE.SRGBColorSpace;
  scene.background = sky;
  scene.fog = new THREE.FogExp2(new THREE.Color(colors[colors.length - 1]).getHex(), 0.05);

  const ambient = new THREE.HemisphereLight(0xfff2d9, 0x3a1420, 1.2);
  const key = new THREE.DirectionalLight(0xffdca8, 2.6);
  key.position.set(4, 6, 5);
  const rim = new THREE.DirectionalLight(0xffb86b, 2.0);
  rim.position.set(-4, 3, -3);
  scene.add(ambient, key, rim);

  // Shared primitive geometries so scenes never allocate their own box/sphere/gem.
  const box = new THREE.BoxGeometry();
  const sphere = new THREE.SphereGeometry(1, 16, 12);
  const gem = new THREE.OctahedronGeometry();

  const materialCache = new Map<string, THREE.Material>();
  function material(color: THREE.ColorRepresentation, metalness = 0) {
    const id = `${color}:${metalness}`;
    let m = materialCache.get(id);
    if (!m) {
      m =
        metalness < 0
          ? new THREE.MeshBasicMaterial({ color })
          : new THREE.MeshStandardMaterial({ color, metalness, roughness: 0.32 });
      materialCache.set(id, m);
    }
    return m;
  }

  function put(
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    m: THREE.Material | THREE.ColorRepresentation,
    x = 0,
    y = 0,
    z = 0,
    sx = 1,
    sy = sx,
    sz = sx,
  ) {
    const mesh = new THREE.Mesh(geo, m instanceof THREE.Material ? m : material(m));
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    parent.add(mesh);
    return mesh;
  }

  function group(parent: THREE.Object3D = scene, x = 0, y = 0, z = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }

  // Additive-blended radial-gradient sprite — the cheap trick behind every
  // warm "glow" around a light source in this style of scene.
  let glowTexture: THREE.CanvasTexture | null = null;
  function glow(parent: THREE.Object3D, x: number, y: number, z: number, r: number, color: THREE.ColorRepresentation = 0xffbc58) {
    if (!glowTexture) {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const g = c.getContext("2d")!;
      const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      grd.addColorStop(0, "#fff");
      grd.addColorStop(0.15, "#ffffff87");
      grd.addColorStop(0.45, "#ffffff29");
      grd.addColorStop(1, "#ffffff00");
      g.fillStyle = grd;
      g.fillRect(0, 0, 128, 128);
      glowTexture = new THREE.CanvasTexture(c);
    }
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ color, map: glowTexture, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }),
    );
    sprite.position.set(x, y, z);
    sprite.scale.setScalar(r);
    parent.add(sprite);
    return sprite;
  }

  const resize = () => {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };

  const dispose = () => {
    renderer.dispose();
    glowTexture?.dispose();
    canvas.remove();
  };

  return { THREE, scene, camera, renderer, rnd, group, put, material, glow, box, sphere, gem, resize, dispose };
}
