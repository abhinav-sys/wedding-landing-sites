import * as THREE from "three";
import { clamp01, createStage, type SceneApi } from "@/templates/kit/stage";

/**
 * Monsoon Courtyard: an open square court in the rains. Opening it brings the
 * downpour and lights the niches; each chapter turns to face the next side.
 */
export function startCourtyard(host: HTMLElement): SceneApi {
  const s = createStage(host, 7717, ["#1d2f42", "#456a7a", "#c2b7a0", "#2c3c44"], 0.6);
  const { scene, camera, random, solid, mesh, glow, scatter } = s;
  scene.fog = new THREE.Fog(0x55717b, 12, 34);
  scene.add(new THREE.HemisphereLight(0xdcefff, 0x2c2018, 1.9));
  const sky = new THREE.DirectionalLight(0xbfd8ff, 1.2);
  sky.position.set(3, 9, 2);
  scene.add(sky);

  const plaster = solid(0xd9c3a0);
  const wood = solid(0x6b3f28);
  const roofTile = solid(0xa9492f);
  const brass = solid(0xd2a14c, { metalness: 0.7, roughness: 0.3 });
  const green = solid(0x2f7a4f, { side: THREE.DoubleSide });
  const cube = new THREE.BoxGeometry(1, 1, 1);
  const column = new THREE.CylinderGeometry(1, 1, 1, 10);

  // Checked stone floor.
  const dark = new THREE.Color(0x4f676c);
  const pale = new THREE.Color(0x8fa3a0);
  scatter(cube, solid(0xffffff, { roughness: 0.25, metalness: 0.2 }), 256, (d, i) => {
    const col = i % 16;
    const row = Math.floor(i / 16);
    d.position.set((col - 7.5) * 1.02, -0.1, (row - 7.5) * 1.02);
    d.scale.set(1, 0.2, 1);
    return (col + row) % 2 ? dark : pale;
  });

  // Four identical verandas, rotated into a square.
  const doorColours = [0x1f6d73, 0x9a3b34, 0x2f5d8c, 0x6e7b2f];
  for (let side = 0; side < 4; side++) {
    const wing = new THREE.Group();
    wing.rotation.y = (side * Math.PI) / 2;
    scene.add(wing);
    mesh(cube, plaster, 0, 2.2, -8.8, 17.6, 4.4, 0.3, wing);
    for (let p = -3; p <= 3; p += 1) {
      const x = p * 2.35;
      mesh(column, wood, x, 1.55, -7.2, 0.14, 3.1, 0.14, wing);
      mesh(cube, wood, x, 3.12, -7.2, 0.6, 0.18, 0.5, wing);
      mesh(cube, brass, x, 0.12, -7.2, 0.45, 0.24, 0.45, wing);
    }
    mesh(cube, wood, 0, 3.32, -7.2, 15, 0.22, 0.34, wing);
    const roof = mesh(cube, roofTile, 0, 3.95, -7.6, 15.6, 0.16, 2.6, wing);
    roof.rotation.x = 0.32;
    for (let t = 0; t < 40; t++) {
      mesh(column, roofTile, -7.6 + t * 0.39, 4.04, -7.6, 0.09, 2.6, 0.09, wing).rotation.x = Math.PI / 2 + 0.32;
    }
    const door = solid(doorColours[side]);
    for (const x of [-3.5, 0, 3.5]) {
      mesh(cube, door, x, 1.15, -8.62, 1.3, 2.3, 0.12, wing);
      mesh(cube, brass, x, 1.2, -8.53, 0.04, 2.2, 0.04, wing);
      mesh(new THREE.TorusGeometry(0.75, 0.07, 6, 24, Math.PI), wood, x, 2.32, -8.6, 1, 1, 1, wing);
    }
  }

  // Brass pots and banana leaves at the corners of a small central basin.
  mesh(new THREE.CylinderGeometry(1.5, 1.6, 0.35, 32), solid(0x8a5a3c), 0, 0.18, 0);
  mesh(new THREE.CircleGeometry(1.32, 32), solid(0x2a5a66, { metalness: 0.6, roughness: 0.15 }), 0, 0.37, 0).rotation.x = -Math.PI / 2;
  const pot = new THREE.LatheGeometry(
    [[0, 0], [0.34, 0.04], [0.5, 0.35], [0.4, 0.66], [0.18, 0.76], [0.28, 0.92]].map(([x, y]) => new THREE.Vector2(x, y)),
    20,
  );
  const blade = new THREE.Shape();
  blade.moveTo(0, 0);
  blade.bezierCurveTo(0.45, 0.45, 0.42, 1.4, 0, 1.95);
  blade.bezierCurveTo(-0.42, 1.4, -0.45, 0.45, 0, 0);
  const frond = new THREE.ShapeGeometry(blade, 12);
  // Outside the circle the camera travels, so a leaf can never fill the screen.
  for (const x of [-5.3, 5.3]) {
    for (const z of [-5.3, 5.3]) {
      mesh(pot, brass, x, 0, z);
      for (let l = 0; l < 6; l++) {
        const stalk = new THREE.Group();
        stalk.position.set(x, 0.85, z);
        stalk.rotation.set(0.5, l * 1.05, 0, "YXZ");
        scene.add(stalk);
        mesh(frond, green, 0, 0, 0, 1, 0.8 + random() * 0.4, 1, stalk);
      }
    }
  }

  const lamps: THREE.Sprite[] = [];
  for (let side = 0; side < 4; side++) {
    for (let p = -2.5; p <= 2.5; p += 1) {
      const lamp = glow(0xffab45, 0.9);
      lamp.position.set(p * 2.35, 2.55, -7.15).applyAxisAngle(new THREE.Vector3(0, 1, 0), (side * Math.PI) / 2);
      lamps.push(lamp);
    }
  }

  // Marigold toran across every veranda, and hanging brass lamps.
  for (let side = 0; side < 4; side++) {
    const wing = new THREE.Group();
    wing.rotation.y = (side * Math.PI) / 2;
    scene.add(wing);
    for (let p = -3; p < 3; p++) {
      s.garland(new THREE.Vector3(p * 2.35, 3.15, -6.95), new THREE.Vector3((p + 1) * 2.35, 3.15, -6.95), 0.32, wing);
      mesh(column, brass, (p + 0.5) * 2.35, 2.45, -6.95, 0.015, 0.5, 0.015, wing);
      mesh(new THREE.SphereGeometry(0.13, 12, 8), brass, (p + 0.5) * 2.35, 2.15, -6.95, 1, 0.8, 1, wing);
    }
  }
  // A rangoli around the basin and blossoms floating in it.
  const rangoli = s.paint(512, 512, (c) => {
    c.translate(256, 256);
    ["#d9472b", "#f2b63a", "#f6ead2"].forEach((colour, ring) => {
      c.fillStyle = colour;
      for (let i = 0; i < 24; i++) {
        c.save();
        c.rotate((i / 24) * Math.PI * 2 + ring * 0.13);
        c.beginPath();
        c.ellipse(0, -232 + ring * 30, 13 - ring * 2, 24 - ring * 4, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    });
  });
  mesh(new THREE.PlaneGeometry(5.4, 5.4), new THREE.MeshBasicMaterial({ map: rangoli, transparent: true, opacity: 0.8 }), 0, 0.012, 0).rotation.x = -Math.PI / 2;
  const blossom = new THREE.SphereGeometry(0.11, 8, 5);
  const bloomColours = [new THREE.Color(0xf59a1b), new THREE.Color(0xe0527a), new THREE.Color(0xfff1d0)];
  scatter(blossom, solid(0xffffff), 34, (d, i) => {
    const a = random() * Math.PI * 2;
    const r = Math.sqrt(random()) * 1.2;
    d.position.set(Math.cos(a) * r, 0.4, Math.sin(a) * r);
    d.scale.set(1, 0.45, 1);
    return bloomColours[i % 3];
  });
  s.petals([0xf59a1b, 0xe0527a], 36);

  // Rain streaks and the rings they leave.
  const drops = 1400;
  const rainPositions = new Float32Array(drops * 6);
  const seeds = Array.from({ length: drops }, () => ({ x: (random() - 0.5) * 13, z: (random() - 0.5) * 13, y: random() * 9, v: 7 + random() * 4 }));
  const rainGeometry = new THREE.BufferGeometry();
  rainGeometry.setAttribute("position", new THREE.BufferAttribute(rainPositions, 3));
  const rainMaterial = new THREE.LineBasicMaterial({ color: 0xe4f4ff, transparent: true, opacity: 0 });
  const rain = new THREE.LineSegments(rainGeometry, rainMaterial);
  rain.frustumCulled = false;
  scene.add(rain);
  const ringShape = new THREE.RingGeometry(0.85, 1, 20);
  const ripples = Array.from({ length: 90 }, () => {
    const ring = mesh(ringShape, new THREE.MeshBasicMaterial({ color: 0xdff2ff, transparent: true, depthWrite: false }), (random() - 0.5) * 12, 0.02, (random() - 0.5) * 12);
    ring.rotation.x = -Math.PI / 2;
    return { ring, phase: random() };
  });

  // A rainbow for the last chapter.
  const arcs = [0xe5573f, 0xf2a83b, 0xf4df5a, 0x5fbf6a, 0x4a90d9, 0x8b63c9].map((colour, i) => {
    const material = new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity: 0, fog: false, side: THREE.DoubleSide });
    const arc = mesh(new THREE.RingGeometry(9 - i * 0.28, 9.26 - i * 0.28, 64, 1, 0, Math.PI), material, 0, 1, -16);
    return { arc, material };
  });
  const bow = new THREE.Group();
  arcs.forEach(({ arc }) => bow.add(arc));
  scene.add(bow);

  return s.run(({ time, delta, stop, opened, final }) => {
    const pour = opened < 0 ? 0 : clamp01(opened / 2.5) * (final ? 0.25 : 1);
    rainMaterial.opacity = 0.55 * pour;
    seeds.forEach((d, i) => {
      if (!s.still) d.y = (d.y - d.v * delta + 9) % 9;
      rainPositions.set([d.x, d.y, d.z, d.x + 0.03, d.y + 0.32, d.z], i * 6);
    });
    rainGeometry.attributes.position.needsUpdate = true;
    ripples.forEach(({ ring, phase }) => {
      const age = (time * 1.4 + phase) % 1;
      ring.scale.setScalar(0.04 + age * 0.34);
      ring.material.opacity = (1 - age) * 0.6 * pour;
    });
    lamps.forEach((lamp, i) => {
      lamp.material.opacity = opened < 0 ? 0.1 : clamp01(opened - i * 0.06) * (0.9 + Math.sin(time * 7 + i) * 0.1);
    });

    const angle = (stop * Math.PI) / 2 + Math.sin(time * 0.2) * 0.03;
    camera.position.set(Math.sin(angle) * 5.6, 2.7, Math.cos(angle) * 5.6);
    camera.lookAt(-Math.sin(angle) * 4, opened < 0 ? 1.7 : 0.9, -Math.cos(angle) * 4);
    bow.rotation.y = angle;
    arcs.forEach(({ material }) => {
      material.opacity += ((final ? 0.55 : 0) - material.opacity) * Math.min(1, delta * 1.5);
    });
  });
}
