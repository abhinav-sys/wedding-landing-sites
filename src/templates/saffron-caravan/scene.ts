import * as THREE from "three";
import { clamp01, createStage, type SceneApi } from "@/templates/kit/stage";

/**
 * Saffron Caravan: camp in the dunes after sunset. The guest parts the tent
 * flaps, then travels camp to camp behind a walking caravan; fireworks close it.
 */
const SPACING = 11;

export function startCaravan(host: HTMLElement): SceneApi {
  const s = createStage(host, 2609, ["#0b0e30", "#3b2a66", "#d9642e", "#f7bd58", "#7a3b1c"], 0.8);
  const { scene, camera, random, solid, mesh, glow, scatter } = s;
  scene.fog = new THREE.Fog(0x8a4528, 25, 75);
  scene.add(new THREE.HemisphereLight(0xc9b8ff, 0x8a4a1c, 1.6));
  const horizon = new THREE.DirectionalLight(0xff8c3a, 2.2);
  horizon.position.set(5, 2, -8);
  scene.add(horizon);

  const dune = (x: number, z: number) =>
    Math.sin(x * 0.16 + z * 0.05) * 1.1 + Math.sin(z * 0.11 - x * 0.07) * 0.8 - 1.2 + Math.min(Math.abs(x) * 0.07, 2);
  const ground = new THREE.PlaneGeometry(90, 180, 90, 180);
  ground.rotateX(-Math.PI / 2);
  ground.translate(0, 0, -60);
  const points = ground.attributes.position;
  for (let i = 0; i < points.count; i++) points.setY(i, dune(points.getX(i), points.getZ(i)));
  ground.computeVertexNormals();
  mesh(ground, solid(0xc9772f, { roughness: 1 }));

  const cone = new THREE.ConeGeometry(1, 1, 8, 1, true);
  const column = new THREE.CylinderGeometry(1, 1, 1, 8);
  const ball = new THREE.SphereGeometry(1, 12, 10);
  const wood = solid(0x4a2a18);
  const gold = solid(0xe8b04a, { metalness: 0.6, roughness: 0.35 });
  const cloths = [0x9e2f3c, 0x1f5f7a, 0xd96f1e, 0x5b2f73].map((c) => solid(c, { side: THREE.DoubleSide }));
  const trim = solid(0xf3d9a4, { side: THREE.DoubleSide });

  // One camp beside the path for each chapter, alternating sides.
  const fires: THREE.Sprite[] = [];
  for (let camp = 0; camp < 12; camp++) {
    const z = -camp * SPACING - 3;
    const side = camp % 2 ? 1 : -1;
    const x = side * 4.6;
    const y = dune(x, z);
    const cloth = cloths[camp % cloths.length];
    mesh(column, cloth, x, y + 0.75, z, 1.7, 1.5, 1.7);
    mesh(column, trim, x, y + 1.5, z, 1.85, 0.16, 1.85);
    mesh(cone, cloth, x, y + 2.35, z, 1.95, 1.6, 1.95);
    mesh(column, wood, x, y + 3.4, z, 0.04, 0.8, 0.04);
    mesh(ball, gold, x, y + 3.82, z, 0.09);
    const fx = side * 2.5;
    const fire = glow(0xff8a1e, 1.5);
    fire.position.set(fx, dune(fx, z + 1.5) + 0.3, z + 1.5);
    fires.push(fire);
    for (let log = 0; log < 3; log++) {
      mesh(column, wood, fx, dune(fx, z + 1.5) + 0.1, z + 1.5, 0.07, 0.8, 0.07).rotation.set(0, log * 1.05, Math.PI / 2);
    }
  }

  // Lamps strung across the track between camps.
  const bulbs: THREE.Sprite[] = [];
  for (let camp = 0; camp < 12; camp++) {
    const z = -camp * SPACING - 8;
    const height = dune(0, z) + 5.2;
    for (const x of [-3.4, 3.4]) mesh(column, wood, x, (dune(x, z) + height) / 2, z, 0.06, height - dune(x, z), 0.06);
    s.garland(new THREE.Vector3(-3.4, height, z), new THREE.Vector3(3.4, height, z), 0.5);
    for (let b = 1; b < 8; b++) {
      const t = b / 8;
      const bulb = glow(0xffc766, 0.5);
      bulb.position.set(-3.4 + t * 6.8, height - 4 * 0.5 * t * (1 - t) - 0.22, z);
      bulbs.push(bulb);
    }
  }

  // A fort on the far ridge that stays ahead of the caravan.
  const fort = new THREE.Group();
  scene.add(fort);
  const wall = new THREE.MeshBasicMaterial({ color: 0x4a1f3a, fog: false });
  const window_ = new THREE.MeshBasicMaterial({ color: 0xffc766, fog: false });
  const box = new THREE.BoxGeometry(1, 1, 1);
  mesh(box, wall, 0, 0, 0, 30, 4, 1, fort);
  for (let i = -5; i <= 5; i++) {
    const tall = 5 + ((i * i * 7) % 5);
    mesh(column, wall, i * 2.8, tall / 2, 0, 0.9, tall, 0.9, fort);
    mesh(ball, wall, i * 2.8, tall, 0, 1.05, 1.2, 1.05, fort);
    for (let w = 0; w < 3; w++) mesh(box, window_, i * 2.8, 1 + w * 1.4, 0.95, 0.22, 0.45, 0.05, fort);
  }
  s.petals([0xf59a1b, 0xffd56b], 45);

  // The caravan: camels built from simple shapes.
  const hide = solid(0x3d2112);
  function camel(saddle: THREE.Material) {
    const g = new THREE.Group();
    scene.add(g);
    mesh(ball, hide, 0, 1.15, 0, 0.36, 0.36, 0.7, g);
    mesh(ball, hide, 0, 1.48, -0.05, 0.22, 0.3, 0.26, g);
    mesh(column, hide, 0, 1.55, -0.78, 0.09, 0.85, 0.09, g).rotation.x = -0.62;
    mesh(ball, hide, 0, 1.92, -1.08, 0.13, 0.13, 0.24, g);
    mesh(ball, saddle, 0, 1.42, 0.2, 0.4, 0.2, 0.3, g);
    for (const px of [-0.24, 0.24]) {
      for (const pz of [0.02, 0.4]) mesh(column, gold, px, 1.8, pz, 0.018, 0.62, 0.018, g);
    }
    mesh(cone, saddle, 0, 2.27, 0.21, 0.44, 0.34, 0.44, g);
    mesh(ball, gold, 0, 2.48, 0.21, 0.05, 0.05, 0.05, g);
    for (const px of [-0.41, 0.41]) {
      for (let t = 0; t < 4; t++) mesh(ball, gold, px, 1.22, 0.02 + t * 0.12, 0.035, 0.07, 0.035, g);
    }
    const legs = [[-0.2, -0.45], [0.2, -0.45], [-0.2, 0.45], [0.2, 0.45]].map(([lx, lz]) => {
      const hip = new THREE.Group();
      hip.position.set(lx, 1, lz);
      g.add(hip);
      mesh(column, hide, 0, -0.5, 0, 0.055, 1, 0.055, hip);
      return hip;
    });
    return { g, legs };
  }
  const caravan = Array.from({ length: 5 }, (_, i) => camel(cloths[(i + 1) % cloths.length]));

  scatter(ball, new THREE.MeshBasicMaterial({ color: 0xfff1d0, fog: false }), 350, (d) => {
    d.position.set((random() - 0.5) * 90, 9 + random() * 30, -20 - random() * 110);
    d.scale.setScalar(0.03 + random() * 0.05);
  });
  const moonGlow = glow(0xffe4b0, 7);

  // Tent flaps that fill the view until the guest parts them.
  const flapShape = new THREE.PlaneGeometry(4.4, 7, 12, 1);
  const folds = flapShape.attributes.position;
  for (let i = 0; i < folds.count; i++) folds.setZ(i, Math.sin(folds.getX(i) * 6) * 0.09);
  flapShape.computeVertexNormals();
  const flapCloth = solid(0x8c2433, { side: THREE.DoubleSide });
  const flaps = [-1, 1].map((side) => {
    const flap = new THREE.Group();
    scene.add(flap);
    mesh(flapShape, flapCloth, 0, 0, 0, 1, 1, 1, flap);
    mesh(new THREE.BoxGeometry(0.14, 7, 0.05), gold, -side * 2.12, 0, 0.12, 1, 1, 1, flap);
    return { flap, side };
  });

  const palette = [0xffd56b, 0xff6f91, 0x7ee8fa, 0xb9ff8a];
  const bursts = Array.from({ length: 5 }, (_, b) => ({
    sparks: Array.from({ length: 36 }, () => {
      const spark = glow(palette[b % palette.length], 0.34);
      const direction = new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize();
      return { spark, direction };
    }),
    x: (random() - 0.5) * 12,
    y: 5 + random() * 3,
    delay: b * 0.55,
  }));

  return s.run(({ time, stop, opened, final }) => {
    const z = 7 - stop * SPACING;
    const y = dune(0, z - 7) + 2.6;
    camera.position.set(Math.sin(time * 0.3) * 0.15, y, z);
    camera.lookAt(0, y - (opened < 0 ? 0.3 : 1.1), z - 9);
    moonGlow.position.set(-9, 11, z - 45);
    fort.position.set(0, y - 4.5, z - 62);
    bulbs.forEach((bulb, i) => (bulb.material.opacity = 0.75 + Math.sin(time * 4 + i * 1.7) * 0.25));

    const part = opened < 0 ? 0 : clamp01(opened / 2.2);
    const eased = part * part * (3 - 2 * part);
    flaps.forEach(({ flap, side }) => {
      flap.visible = part < 1;
      flap.position.set(side * (2.1 + eased * 5.5), y - 0.2, z - 4.2);
      flap.rotation.y = -side * eased * 0.9;
    });

    caravan.forEach(({ g, legs }, i) => {
      const gz = z - 13 - i * 2.4;
      const gx = 1.5 + Math.sin(gz * 0.08) * 0.8;
      g.position.set(gx, dune(gx, gz), gz);
      legs.forEach((leg, l) => (leg.rotation.x = Math.sin(time * 2.2 + i + (l % 3 ? Math.PI : 0)) * 0.22));
    });
    fires.forEach((fire, i) => fire.scale.setScalar(1.4 + Math.sin(time * 9 + i * 2) * 0.2));

    bursts.forEach((burst) => {
      const age = final ? (time + 10 - burst.delay) % 3 : -1;
      burst.sparks.forEach(({ spark, direction }) => {
        spark.visible = age >= 0 && age < 2;
        if (!spark.visible) return;
        const reach = (1 - Math.exp(-age * 2.4)) * 3;
        spark.position.set(burst.x, burst.y - age * age * 0.25, z - 22).addScaledVector(direction, reach);
        spark.material.opacity = 1 - age / 2;
      });
    });
  });
}
