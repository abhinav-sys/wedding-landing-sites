import * as THREE from "three";
import type { SceneApi } from "@/templates/kit/stage";

/**
 * Deepotsav Ghat — an original procedural scene. A river runs away from the
 * viewer at dusk between two stepped stone banks. Marigold garlands arch over
 * the water, lamps wait on every step and light up in a wave, diyas drift on
 * the current, and sky lanterns rise at the last stop.
 */
const STOP_SPACING = 7;
const RIVER_HALF = 3.2;
const LENGTH = 90;

export function startGhatScene(host: HTMLElement): SceneApi {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x5a3350, 18, 55);
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 120);

  let state = 90210;
  const random = () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };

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
    g.addColorStop(0, "#06222b");
    g.addColorStop(0.3, "#12414a");
    g.addColorStop(0.46, "#a2506a");
    g.addColorStop(0.55, "#f08a3c");
    g.addColorStop(1, "#5a3350");
    c.fillStyle = g;
    c.fillRect(0, 0, 4, 512);
  });
  const halo = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.2, "rgba(255,200,110,.7)");
    g.addColorStop(1, "rgba(255,120,30,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });

  scene.add(new THREE.HemisphereLight(0x8fd0d8, 0x40201c, 1.6));
  const sunLight = new THREE.DirectionalLight(0xffa24d, 2.4);
  sunLight.position.set(2, 3, -10);
  scene.add(sunLight);

  const sandstone = new THREE.MeshStandardMaterial({ color: 0xa4603f, roughness: 0.9 });
  const darkstone = new THREE.MeshStandardMaterial({ color: 0x6d3b35, roughness: 0.95 });
  const teal = new THREE.MeshStandardMaterial({ color: 0x1f6f70, roughness: 0.6 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.35, metalness: 0.6 });
  const clay = new THREE.MeshStandardMaterial({ color: 0x8c3d22, roughness: 0.8 });
  const petal = new THREE.MeshStandardMaterial({ roughness: 0.7, emissive: 0x6a2600 });

  const cube = new THREE.BoxGeometry(1, 1, 1);
  const post = new THREE.CylinderGeometry(1, 1, 1, 8);
  const roof = new THREE.ConeGeometry(1, 1, 4);
  const bud = new THREE.IcosahedronGeometry(1, 0);
  const bowl = new THREE.SphereGeometry(1, 10, 5, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);

  function mesh(geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number, sx: number, sy: number, sz: number) {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    scene.add(m);
    return m;
  }

  // ---- banks: five broad steps on each side -------------------------------
  for (const side of [-1, 1]) {
    for (let step = 0; step < 5; step++) {
      const x = side * (RIVER_HALF + 0.35 + step * 0.7);
      mesh(cube, step % 2 ? darkstone : sandstone, x, -0.95 + step * 0.34, -LENGTH / 2 + 8, 0.72, 0.36, LENGTH);
    }
    mesh(cube, darkstone, side * (RIVER_HALF + 5.6), 0.2, -LENGTH / 2 + 8, 3.6, 0.9, LENGTH);
  }

  // ---- tiered pavilions along the top of each bank ------------------------
  for (let z = -4; z > -LENGTH + 12; z -= 6.5) {
    for (const side of [-1, 1]) {
      const x = side * (RIVER_HALF + 4.4 + random() * 0.9);
      const scale = 0.85 + random() * 0.45;
      const at = z + random() * 2;
      mesh(cube, sandstone, x, 0.8, at, 1.9 * scale, 0.3, 1.9 * scale);
      for (const dx of [-0.7, 0.7]) {
        for (const dz of [-0.7, 0.7]) {
          mesh(post, teal, x + dx * scale, 0.95 + 0.7 * scale, at + dz * scale, 0.08, 1.4 * scale, 0.08);
        }
      }
      for (let tier = 0; tier < 3; tier++) {
        const y = 0.95 + (1.55 + tier * 0.42) * scale;
        const wide = (1.45 - tier * 0.38) * scale;
        mesh(roof, tier % 2 ? teal : clay, x, y, at, wide, 0.45 * scale, wide).rotation.y = Math.PI / 4;
      }
      mesh(bud, brass, x, 0.95 + 2.75 * scale, at, 0.12, 0.28, 0.12);
    }
  }

  // ---- marigold garlands arching over the river, one per stop -------------
  const arches = 9;
  const perArch = 150;
  const blooms = new THREE.InstancedMesh(bud, petal, arches * perArch);
  const dummy = new THREE.Object3D();
  const colours = [0xff8a14, 0xffb01f, 0xf2651a, 0xffd23f].map((c) => new THREE.Color(c));
  let n = 0;
  for (let a = 0; a < arches; a++) {
    const z = -1.5 - a * STOP_SPACING;
    for (let i = 0; i < perArch; i++) {
      const t = i / (perArch - 1);
      const x = (t - 0.5) * 2 * (RIVER_HALF + 0.5);
      const rise = Math.sin(t * Math.PI) * 2.5;
      const swag = i % 3 === 0 ? Math.abs(Math.sin(t * Math.PI * 7)) * 0.55 : 0;
      dummy.position.set(x + (random() - 0.5) * 0.1, 0.55 + rise - swag, z + (random() - 0.5) * 0.14);
      dummy.scale.setScalar(0.07 + random() * 0.045);
      dummy.rotation.set(random() * 3, random() * 3, random() * 3);
      dummy.updateMatrix();
      blooms.setMatrixAt(n, dummy.matrix);
      blooms.setColorAt(n, colours[i % colours.length]);
      n++;
    }
    for (const side of [-1, 1]) mesh(post, brass, side * (RIVER_HALF + 0.5), -0.1, z, 0.09, 1.5, 0.09);
  }
  scene.add(blooms);

  // ---- lamps on the steps (dark until lit) --------------------------------
  const flames: { sprite: THREE.Sprite; delay: number; size: number }[] = [];
  function flame(x: number, y: number, z: number, size: number, delay: number) {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: halo, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }),
    );
    sprite.position.set(x, y, z);
    sprite.scale.setScalar(size);
    scene.add(sprite);
    flames.push({ sprite, delay, size });
    return sprite;
  }
  for (let z = 3; z > -LENGTH + 14; z -= 1.15) {
    for (const side of [-1, 1]) {
      for (const step of [0, 2]) {
        const x = side * (RIVER_HALF + 0.3 + step * 0.7);
        const y = -0.74 + step * 0.34;
        mesh(bowl, clay, x, y + 0.08, z, 0.11, 0.08, 0.11);
        flame(x, y + 0.19, z, step ? 0.34 : 0.46, (3 - z) * 0.045 + random() * 0.3);
      }
    }
  }

  // ---- diyas drifting on the current --------------------------------------
  const drifting = Array.from({ length: 70 }, () => {
    const group = new THREE.Group();
    const dish = new THREE.Mesh(bowl, clay);
    dish.scale.set(0.17, 0.1, 0.17);
    dish.position.y = 0.05;
    group.add(dish);
    group.position.set((random() - 0.5) * RIVER_HALF * 1.8, -1, 4 - random() * (LENGTH - 20));
    scene.add(group);
    const glow = flame(group.position.x, -0.86, group.position.z, 0.55, 0.8 + random() * 2);
    return { group, glow, x: group.position.x, phase: random() * 7 };
  });

  // ---- the river -----------------------------------------------------------
  const riverUniforms = { time: { value: 0 }, lit: { value: 0 } };
  const river = new THREE.Mesh(
    new THREE.PlaneGeometry(RIVER_HALF * 2, LENGTH, 48, 360),
    new THREE.ShaderMaterial({
      uniforms: riverUniforms,
      vertexShader: `uniform float time; varying vec3 world; varying float swell;
        void main(){
          vec3 p = position;
          swell = sin(p.y*2.1 + time*1.3)*.5 + sin(p.x*3.4 - time + p.y*.8)*.5;
          p.z += swell*.035;
          vec4 w = modelMatrix*vec4(p,1.0); world = w.xyz;
          gl_Position = projectionMatrix*viewMatrix*w;
        }`,
      fragmentShader: `uniform float time; uniform float lit; varying vec3 world; varying float swell;
        void main(){
          float far = clamp(-world.z/45.0, 0.0, 1.0);
          vec3 colour = mix(vec3(.010,.060,.075), vec3(.42,.12,.11), far);
          float glint = pow(max(0.0, sin(world.z*9.0 + time*2.0 + sin(world.x*4.0))), 14.0);
          float bank = smoothstep(1.4, 3.1, abs(world.x));
          colour += vec3(1.0,.45,.10)*glint*(.05 + .55*bank*lit);
          colour += vec3(.9,.35,.08)*exp(-abs(world.x)*2.2)*far*(.25 + .25*swell);
          gl_FragColor = vec4(colour,1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, -1.02, -LENGTH / 2 + 8);
  scene.add(river);

  // ---- setting sun and first stars ----------------------------------------
  const sun = new THREE.Mesh(new THREE.CircleGeometry(4.2, 64), new THREE.MeshBasicMaterial({ color: 0xffb45c, fog: false }));
  scene.add(sun);
  const starPositions: number[] = [];
  for (let i = 0; i < 260; i++) starPositions.push((random() - 0.5) * 80, 7 + random() * 24, -random() * 20);
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute("position", new THREE.Float32BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xfff2d6, size: 0.09, fog: false }));
  scene.add(stars);

  // ---- sky lanterns for the last stop -------------------------------------
  const paper = new THREE.MeshBasicMaterial({ color: 0xffa545 });
  const shade = new THREE.CylinderGeometry(0.2, 0.14, 0.34, 10, 1, true);
  const lanterns = Array.from({ length: 45 }, () => {
    const group = new THREE.Group();
    group.add(new THREE.Mesh(shade, paper));
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: halo, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }),
    );
    glow.scale.setScalar(1);
    group.add(glow);
    group.visible = false;
    scene.add(group);
    return { group, x: (random() - 0.5) * 9, z: -4 - random() * 14, delay: random() * 4, speed: 0.35 + random() * 0.35 };
  });

  // ---- loop ----------------------------------------------------------------
  let targetStop = 0;
  let stop = 0;
  let litAt = -1;
  let releasedAt = -1;
  let elapsed = 0;
  let last = performance.now();
  let frameId = 0;

  function resize() {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Portrait phones need a taller field of view to keep both banks visible.
    camera.fov = camera.aspect < 1 ? 74 : 55;
    camera.updateProjectionMatrix();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  function frame(now: number) {
    frameId = requestAnimationFrame(frame);
    const delta = Math.min(0.05, (now - last) / 1000);
    last = now;
    elapsed += delta;
    const time = still ? 0 : elapsed;

    stop += (targetStop - stop) * (still ? 1 : Math.min(1, delta * 1.5));
    const z = 5.5 - stop * STOP_SPACING;
    camera.position.set(Math.sin(time * 0.25) * 0.18, 0.95 + Math.sin(time * 0.6) * 0.04, z);
    camera.lookAt(0, releasedAt < 0 ? 0.55 : 1.8, z - 9);
    sun.position.set(0, 1.2, z - 62);
    stars.position.z = z - 45;

    riverUniforms.time.value = time;
    const since = litAt < 0 ? -1 : elapsed - litAt;
    riverUniforms.lit.value = Math.max(0, Math.min(1, since / 3));
    flames.forEach((f, i) => {
      const on = since < 0 ? 0 : Math.max(0, Math.min(1, (since - f.delay) * 2.5));
      const flicker = still ? 1 : 0.9 + Math.sin(time * 9 + i) * 0.1;
      f.sprite.material.opacity = on;
      f.sprite.scale.setScalar(f.size * flicker);
    });
    // One lamp glows at the landing before the guest lights the rest.
    if (since < 0) drifting[0].glow.material.opacity = 1;
    drifting.forEach((d, i) => {
      const x = i === 0 && since < 0 ? 0 : d.x + Math.sin(time * 0.3 + d.phase) * 0.25;
      const dz = i === 0 && since < 0 ? z - 4 : d.group.position.z;
      const y = -0.98 + Math.sin(time * 1.4 + d.phase) * 0.03;
      d.group.position.set(x, y, i === 0 && since < 0 ? dz : d.group.position.z);
      d.glow.position.set(x, y + 0.14, i === 0 && since < 0 ? dz : d.group.position.z);
    });

    const flying = releasedAt < 0 ? -1 : elapsed - releasedAt;
    lanterns.forEach((l) => {
      const age = flying - l.delay;
      l.group.visible = age > 0;
      if (age <= 0) return;
      l.group.position.set(l.x + Math.sin(time + l.delay) * 0.3, -0.6 + ((age * l.speed) % 8), z + l.z);
    });

    renderer.render(scene, camera);
  }
  frameId = requestAnimationFrame(frame);

  return {
    open: () => {
      if (litAt < 0) litAt = elapsed;
    },
    goTo: (next, release) => {
      targetStop = next;
      releasedAt = release ? (releasedAt < 0 ? elapsed : releasedAt) : -1;
    },
    dispose: () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      scene.traverse((object) => {
        const item = object as THREE.Mesh;
        item.geometry?.dispose();
        const material = item.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(material) ? material : material ? [material] : []).forEach((m) => m.dispose());
      });
      [cube, post, roof, bud, bowl, shade].forEach((g) => g.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
