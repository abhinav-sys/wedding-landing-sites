import * as THREE from "three";
import { createStage } from "./stage";
import { buildFlora } from "./templeFlora";

const { sin, cos, PI } = Math;

/** Royal Temple dusk palette, reused from tokens.css. */
const SKY = ["#3a0f1f", "#8a2d3a", "#d98a4a", "#f6c97a"];
const MARIGOLD = 0xf2a33b;
const DEEP_RED = 0xc9452f;
const CREAM = 0xfff0cf;
const GOLD = 0xe9b65e;

function templeSilhouette(world: ReturnType<typeof createStage>) {
  const { group, put, material, box, gem } = world;
  const g = group(world.scene, 0, -0.4, -5);
  const stone = material(0x5a2230, 0);
  const gold = material(GOLD, 0.5);

  const tiers = 5;
  for (let i = 0; i < tiers; i++) {
    const s = 1 - i * 0.16;
    put(g, box, stone, 0, 2.2 + i * 0.46, 0, 1.1 * s, 0.5, 1.1 * s);
  }
  put(g, gem, gold, 0, 2.2 + tiers * 0.46 + 0.22, 0, 0.22, 0.42, 0.22);
  put(g, box, stone, 0, 1.05, 0, 2.6, 2.1, 1.6);

  const archGeo = new THREE.CylinderGeometry(0.55, 0.55, 1.65, 24, 1, false, PI, PI);
  const arch = new THREE.Mesh(archGeo, new THREE.MeshStandardMaterial({ color: 0x2c0f17, roughness: 0.95, side: THREE.DoubleSide }));
  arch.rotation.z = PI / 2;
  arch.position.set(0, 1.4, 0.81);
  g.add(arch);

  g.scale.setScalar(1.05);
  return g;
}

function garlandArch(world: ReturnType<typeof createStage>, rnd: () => number) {
  const { flower } = buildFlora(world);
  const g = world.group(world.scene, 0, -0.5, 2.0);
  g.scale.setScalar(1.15);
  const radius = 2.55;
  const steps = 26;
  const palette = [MARIGOLD, DEEP_RED, CREAM];
  for (let j = 0; j <= steps; j++) {
    const a = PI * (1 - j / steps);
    const x = cos(a) * radius;
    const y = sin(a) * radius + 0.1;
    for (const side of [-0.12, 0.12]) {
      flower(g, x + (rnd() - 0.5) * 0.08, y + (rnd() - 0.5) * 0.08, side, 0.34 + rnd() * 0.16, palette[j % palette.length]);
    }
  }
  // Pillars of marigold dropping either side, like the reference's hanging strands.
  for (const side of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      flower(g, side * (radius + 0.08 + 0.1 * sin(j)), 0.5 - j * 0.34, 0, 0.3 + rnd() * 0.12, j % 2 ? MARIGOLD : DEEP_RED);
    }
  }
  return g;
}

function swing(world: ReturnType<typeof createStage>, rnd: () => number) {
  const { group, put, material, box, sphere, gem } = world;
  const { flower } = buildFlora(world);
  const gold = material(GOLD, 0.6);
  const wood = material(0x5a2b1a, 0);
  const velvet = material(0xa31f2e, 0.1);

  const g = group(world.scene, 0, 0, 1.4);

  const beamY = 2.55;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.9, 10), gold);
  beam.rotation.z = PI / 2;
  beam.position.y = beamY;
  g.add(beam);

  // Floral canopy draped over the beam.
  for (let j = -8; j <= 8; j++) {
    flower(g, j * 0.12, beamY - 0.08 - 0.02 * Math.abs(j), 0, 0.22, j % 2 ? MARIGOLD : CREAM);
  }

  const pivot = group(g, 0, beamY, 0);
  const chainLen = 1.55;
  const seatGroup = group(pivot, 0, -chainLen, 0);

  for (const side of [-1, 1]) {
    const x = side * 0.55;
    // Beaded chain instead of a bare cylinder — small gold beads stacked
    // down the chain, like the reference's jewelled swing ropes.
    for (let j = 0; j < 16; j++) {
      const y = (j / 15) * chainLen;
      put(pivot, sphere, j % 3 === 0 ? material(0xfff0cf, -1) : gold, x, y * -1, 0, 0.028);
    }
    put(pivot, box, gold, x, -chainLen / 2, 0, 0.016, chainLen, 0.016);
  }

  const seat = put(seatGroup, box, wood, 0, 0, 0, 1.25, 0.08, 0.45);
  const cushion = put(seatGroup, box, velvet, 0, 0.09, 0, 1.15, 0.1, 0.4);
  put(seatGroup, gem, gold, 0, 0.16, 0, 0.1, 0.1, 0.1);
  void seat;
  void cushion;

  for (const side of [-1, 1]) {
    put(seatGroup, new THREE.CylinderGeometry(0.03, 0.03, 0.32, 8), gold, side * 0.55, 0.2, 0);
  }

  for (let i = 0; i < 5; i++) {
    flower(seatGroup, (rnd() - 0.5) * 1.0, 0.1, (rnd() - 0.5) * 0.3, 0.18, i % 2 ? MARIGOLD : DEEP_RED);
  }

  return { group: g, pivot };
}

function petalRain(world: ReturnType<typeof createStage>, rnd: () => number, count: number) {
  const { flower } = buildFlora(world);
  // Build one representative petal-cluster geometry+material, then batch
  // instances of it into a single InstancedMesh for density without cost.
  const sample = flower(world.scene, 0, -100, 0, 1, MARIGOLD);
  const mesh = sample.children[0] as THREE.Mesh;
  const instanced = new THREE.InstancedMesh(mesh.geometry, mesh.material as THREE.Material, count);
  instanced.frustumCulled = false;
  world.scene.remove(sample);
  world.scene.add(instanced);

  const dummy = new THREE.Object3D();
  const data = Array.from({ length: count }, () => ({
    x: (rnd() - 0.5) * 7,
    y: rnd() * 6,
    z: (rnd() - 0.5) * 5 - 1,
    speed: 0.25 + rnd() * 0.35,
    drift: rnd() * PI * 2,
    spin: rnd() * PI * 2,
  }));

  function update(dt: number, now: number) {
    data.forEach((p, i) => {
      p.y -= p.speed * dt;
      p.x += sin(now * 0.0006 + p.drift) * 0.004;
      if (p.y < -1.2) {
        p.y = 5.5 + rnd() * 1.5;
        p.x = (rnd() - 0.5) * 7;
      }
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.spin + now * 0.0004, now * 0.0003, p.drift);
      dummy.scale.setScalar(0.22);
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);
    });
    instanced.instanceMatrix.needsUpdate = true;
  }

  return { update };
}

export function startTempleSwingScene(host: HTMLDivElement) {
  const world = createStage(host, SKY, 1337);
  const { scene, rnd, renderer, camera } = world;

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(8, 48),
    new THREE.MeshStandardMaterial({ color: 0x2a1018, roughness: 0.95 }),
  );
  floor.rotation.x = -PI / 2;
  floor.position.y = -1.2;
  scene.add(floor);

  templeSilhouette(world);
  garlandArch(world, rnd);
  const { pivot } = swing(world, rnd);
  const rain = petalRain(world, rnd, 42);

  const sun = world.put(scene, world.sphere, world.material(0xffebbc, -1), 0, 0.9, -13, 2.0);
  world.glow(scene, 0, 0.9, -12.5, 10, 0xffa556);
  void sun;

  // Pendulum state for "tap to push".
  let angle = -0.05;
  let velocity = 0;
  const damping = 0.985;
  const gravity = 2.4;
  function push(strength = 0.8) {
    velocity += strength;
  }

  world.resize();
  const ro = new ResizeObserver(() => world.resize());
  ro.observe(host);

  let raf = 0;
  let last = performance.now();
  function tick(now: number) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;

    const accel = -gravity * sin(angle);
    velocity = (velocity + accel * dt) * damping;
    angle += velocity * dt;
    pivot.rotation.z = angle;

    rain.update(dt, now);

    camera.position.x = sin(now * 0.00012) * 0.5;
    camera.lookAt(0, 1.7, -0.5);

    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(tick);

  return {
    push,
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      world.dispose();
    },
  };
}
