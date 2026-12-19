import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { clamp01, createStage, type SceneApi } from "@/templates/kit/stage";

/**
 * Sheesh Mahal: a row of mirrored chambers. The doors open, and every chapter
 * walks through the next cusped arch into a chamber dressed for that moment.
 */

const ROOM = 9;
const ROOMS = 14;

type Mood = "welcome" | "story" | "haldi" | "mehendi" | "sangeet" | "phere" | "reception" | "gallery" | "rsvp";

const LIGHT: Record<Mood, number> = {
  welcome: 0xffd9a0, story: 0xff9fc0, haldi: 0xffc21f, mehendi: 0x7fe0a0, sangeet: 0x8f7bff,
  phere: 0xff7a2a, reception: 0xfff0cf, gallery: 0xffb27a, rsvp: 0xffd27a,
};

function moodOf(name: string): Mood {
  const n = name.toLowerCase();
  if (/haldi/.test(n)) return "haldi";
  if (/meh[ae]?ndi/.test(n)) return "mehendi";
  if (/sangeet|cocktail/.test(n)) return "sangeet";
  if (/reception/.test(n)) return "reception";
  if (/phere|vivah|wedding|anand|nikah/.test(n)) return "phere";
  return (n in LIGHT ? n : "welcome") as Mood;
}

export function startSheeshMahal(host: HTMLElement): SceneApi {
  const s = createStage(host, 4099, ["#0b0412", "#2a0d33", "#5a1f3c", "#1a0a14"], 0.24);
  s.renderer.toneMapping = THREE.ACESFilmicToneMapping;
  s.renderer.toneMappingExposure = 0.85;
  const { scene, camera, renderer, random, paint, solid, mesh, glow, scatter } = s;
  scene.fog = new THREE.Fog(0x1a0a18, 13, 34);

  // Reflections are what make gold and mirror read as metal.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.22;

  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x250c20, 0.55));
  const keyLight = new THREE.PointLight(0xffd9a0, 26, 16, 1.7);
  const fillLight = new THREE.PointLight(0xff8a50, 9, 12, 1.8);
  scene.add(keyLight, fillLight);

  const gold = solid(0xd9a441, { metalness: 1, roughness: 0.26 });
  const paleGold = solid(0xf0cd7a, { metalness: 1, roughness: 0.18 });
  const stone = solid(0x4a1f3a, { roughness: 0.55, metalness: 0.15 });
  const ivory = solid(0xf3e3c8, { roughness: 0.4 });
  const mirror = solid(0xcfd6e6, { metalness: 1, roughness: 0.12 });
  // The wall mosaic is darker than the accents, so it glints without washing out.
  const mosaic = solid(0xffffff, { metalness: 1, roughness: 0.22 });
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffc766, fog: false });

  const lathe = (points: [number, number][], segments = 24) =>
    new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segments);

  // ---------------------------------------------------------------- shared parts
  /** Half of a many-cusped Mughal arch, traced from the springing to the point. */
  function archPath(half: number, spring: number, rise: number) {
    const points: THREE.Vector2[] = [];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const cusp = 1 - 0.09 * Math.abs(Math.sin(t * Math.PI * 4.5));
      const x = half * Math.cos((t * Math.PI) / 2) * cusp;
      const y = spring + rise * Math.pow(Math.sin((t * Math.PI) / 2), 0.85) * (t > 0.96 ? 1.04 : cusp);
      points.push(new THREE.Vector2(i === 60 ? 0 : x, y));
    }
    return points;
  }
  const HALF = 2.35;
  const SPRING = 3.7;
  const RISE = 2.3;
  const right = archPath(HALF, SPRING, RISE);
  const outline = [...right, ...right.slice(0, -1).reverse().map((p) => new THREE.Vector2(-p.x, p.y))];

  const wallShape = new THREE.Shape();
  wallShape.moveTo(-9, 0);
  wallShape.lineTo(-HALF, 0);
  [...outline].reverse().forEach((p) => wallShape.lineTo(p.x, p.y));
  wallShape.lineTo(HALF, 0);
  wallShape.lineTo(9, 0);
  wallShape.lineTo(9, 11);
  wallShape.lineTo(-9, 11);
  const wallGeometry = new THREE.ExtrudeGeometry(wallShape, { depth: 0.35, bevelEnabled: false });
  const rimCurve = new THREE.CatmullRomCurve3(
    [new THREE.Vector3(HALF, 0, 0), ...outline.map((p) => new THREE.Vector3(p.x, p.y, 0)), new THREE.Vector3(-HALF, 0, 0)],
    false, "catmullrom", 0.1,
  );
  const rimGeometry = new THREE.TubeGeometry(rimCurve, 320, 0.07, 8);
  const outerRimGeometry = new THREE.TubeGeometry(rimCurve, 320, 0.03, 6);
  const columnGeometry = lathe([[0, 0], [0.42, 0], [0.42, 0.22], [0.26, 0.34], [0.3, 0.5], [0.17, 0.75], [0.15, 3.2], [0.22, 3.34], [0.16, 3.44], [0.34, 3.7], [0, 3.7]], 16);
  const diamond = new THREE.OctahedronGeometry(1, 0);

  // Small tilted mirrors: each catches the light at its own angle as the guest walks.
  const tints = [0x8d8a99, 0x6f5a86, 0xb98c46, 0x3f7f74, 0x9a3f66].map((c) => new THREE.Color(c));
  const tileSpots: [number, number][] = [];
  for (let x = -5.2; x <= 5.2; x += 0.36) {
    for (let y = 0.5; y <= 8.2; y += 0.36) {
      const px = x + (Math.round(y / 0.36) % 2 ? 0.18 : 0);
      const inside = Math.abs(px) < HALF + 0.45 && y < SPRING + RISE * Math.cos((Math.abs(px) / (HALF + 0.45)) * (Math.PI / 2)) + 0.45;
      if (!inside) tileSpots.push([px, y]);
    }
  }

  const floorTexture = paint(512, 512, (c) => {
    c.fillStyle = "#efe0c4";
    c.fillRect(0, 0, 512, 512);
    c.translate(256, 256);
    [["#7a2545", 250, 16], ["#1f6b62", 190, 12], ["#b8862f", 130, 8], ["#7a2545", 72, 8]].forEach(([colour, radius, petals]) => {
      c.fillStyle = colour as string;
      for (let i = 0; i < (petals as number); i++) {
        c.save();
        c.rotate((i / (petals as number)) * Math.PI * 2);
        c.beginPath();
        c.moveTo(0, -(radius as number));
        c.quadraticCurveTo(34, -(radius as number) + 46, 0, -(radius as number) + 92);
        c.quadraticCurveTo(-34, -(radius as number) + 46, 0, -(radius as number));
        c.fill();
        c.restore();
      }
    });
    c.strokeStyle = "#b8862f";
    c.lineWidth = 10;
    c.strokeRect(-250, -250, 500, 500);
  });
  floorTexture.wrapS = floorTexture.wrapT = THREE.RepeatWrapping;
  floorTexture.repeat.set(2, 2);
  floorTexture.anisotropy = 8;
  const floorMaterial = new THREE.MeshStandardMaterial({ map: floorTexture, color: 0x9a8578, roughness: 0.16, metalness: 0.35 });
  const floorGeometry = new THREE.PlaneGeometry(18, ROOM);

  // ---------------------------------------------------------------- architecture
  const flames: { sprite: THREE.Sprite; phase: number; size: number }[] = [];
  function flame(x: number, y: number, z: number, parent: THREE.Object3D, size = 0.5) {
    mesh(diamond, flameMat, x, y + 0.07, z, 0.035, 0.09, 0.035, parent);
    const sprite = glow(0xffa63d, size, parent);
    sprite.position.set(x, y + 0.08, z);
    flames.push({ sprite, phase: random() * 6, size });
  }
  const diyaGeometry = lathe([[0, 0], [0.09, 0.01], [0.16, 0.08], [0.14, 0.1], [0, 0.07]], 12);

  const rooms: THREE.Group[] = [];
  const spinners: THREE.Object3D[] = [];
  for (let i = 0; i < ROOMS; i++) {
    const room = new THREE.Group();
    room.position.z = -i * ROOM;
    scene.add(room);
    rooms.push(room);

    mesh(wallGeometry, stone, 0, 0, -0.35, 1, 1, 1, room);
    mesh(rimGeometry, gold, 0, 0, 0.03, 1, 1, 1, room);
    mesh(outerRimGeometry, paleGold, 0, 0, 0.06, 1.13, 1.08, 1, room);
    for (const x of [-HALF - 0.12, HALF + 0.12]) mesh(columnGeometry, ivory, x, 0, 0.22, 1, 1, 1, room);
    scatter(diamond, mosaic, tileSpots.length, (d, k) => {
      d.position.set(tileSpots[k][0], tileSpots[k][1], 0.06);
      d.scale.set(0.1, 0.13, 0.04);
      d.rotation.set((random() - 0.5) * 0.8, (random() - 0.5) * 0.8, 0);
      return tints[Math.floor(random() * tints.length)];
    }, room);
    mesh(floorGeometry, floorMaterial, 0, 0, -ROOM / 2, 1, 1, 1, room).rotation.x = -Math.PI / 2;

    // Rows of lamps lead the eye to the next arch.
    for (let k = 0; k < 5; k++) {
      for (const x of [-2.5, 2.5]) {
        const z = -1.2 - k * 1.7;
        mesh(diyaGeometry, gold, x, 0, z, 1, 1, 1, room);
        flame(x, 0.09, z, room, 0.28);
      }
    }
    // Side walls of the chamber, panelled with mirrors.
    for (const side of [-1, 1]) {
      mesh(new THREE.BoxGeometry(0.2, 8, ROOM), stone, side * 5.4, 4, -ROOM / 2, 1, 1, 1, room);
      for (let k = 0; k < 3; k++) {
        const z = -1.8 - k * 2.8;
        const niche = mesh(new THREE.CircleGeometry(0.62, 6), mirror, side * 5.28, 3, z, 1, 1.9, 1, room);
        niche.rotation.y = -side * Math.PI / 2;
        mesh(new THREE.TorusGeometry(0.68, 0.05, 6, 6), gold, side * 5.27, 3, z, 1, 1.9, 1, room).rotation.y = -side * Math.PI / 2;
      }
    }
  }

  // ---------------------------------------------------------------- centrepieces
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.bezierCurveTo(0.34, 0.2, 0.3, 0.75, 0, 1);
  petalShape.bezierCurveTo(-0.3, 0.75, -0.34, 0.2, 0, 0);
  const petal = new THREE.ShapeGeometry(petalShape, 10);
  function lotus(x: number, y: number, z: number, size: number, colour: number, parent: THREE.Object3D) {
    const material = solid(colour, { side: THREE.DoubleSide, roughness: 0.45, emissive: colour, emissiveIntensity: 0.12 });
    const flower = new THREE.Group();
    flower.position.set(x, y, z);
    flower.scale.setScalar(size);
    parent.add(flower);
    [[10, 1.25, 1], [8, 0.8, 0.85], [6, 0.4, 0.65]].forEach(([count, tilt, length], ring) => {
      for (let k = 0; k < count; k++) {
        const holder = new THREE.Group();
        holder.rotation.set(tilt, (k / count) * Math.PI * 2 + ring * 0.3, 0, "YXZ");
        flower.add(holder);
        mesh(petal, material, 0, 0, 0, length, length, length, holder);
      }
    });
    mesh(new THREE.SphereGeometry(0.16, 12, 8), paleGold, 0, 0.12, 0, 1, 1, 1, flower);
    return flower;
  }

  const plinth = lathe([[0, 0], [1.75, 0], [1.75, 0.16], [1.5, 0.22], [1.5, 0.42], [1.62, 0.5], [0, 0.5]], 8);
  const leaf = solid(0x2f8a52, { side: THREE.DoubleSide, roughness: 0.5 });

  const build: Record<Mood, (g: THREE.Group) => void> = {
    // The great kalash: pot, mango leaves and coconut.
    welcome: (g) => {
      mesh(lathe([[0, 0], [0.55, 0], [0.45, 0.2], [0.95, 0.55], [1.15, 1.15], [0.95, 1.7], [0.48, 1.98], [0.46, 2.14], [0.7, 2.3], [0, 2.3]], 40), gold, 0, 0.5, 0, 1, 1, 1, g);
      for (const [y, r] of [[0.95, 0.82], [1.65, 1.17], [2.3, 0.86]]) mesh(new THREE.TorusGeometry(r, 0.035, 8, 48), paleGold, 0, y, 0, 1, 1, 1, g).rotation.x = Math.PI / 2;
      for (let k = 0; k < 11; k++) {
        const holder = new THREE.Group();
        holder.position.y = 2.72;
        holder.rotation.set(1.05, (k / 11) * Math.PI * 2, 0, "YXZ");
        g.add(holder);
        mesh(petal, leaf, 0, 0.35, 0, 0.9, 1.05, 1, holder);
      }
      mesh(new THREE.SphereGeometry(0.46, 20, 14), solid(0x8a4b24, { roughness: 0.6 }), 0, 3.2, 0, 1, 1.25, 1, g);
    },
    story: (g) => {
      mesh(new THREE.CircleGeometry(2.1, 48), mirror, 0, 0.52, 0, 1, 1, 1, g).rotation.x = -Math.PI / 2;
      lotus(-0.55, 0.75, 0.2, 1.15, 0xff6f9c, g);
      lotus(0.7, 1.45, -0.3, 1.0, 0xffc1d4, g);
      mesh(new THREE.CylinderGeometry(0.04, 0.06, 1, 6), leaf, 0.7, 1, -0.3, 1, 1, 1, g);
    },
    haldi: (g) => {
      mesh(lathe([[0, 0], [0.5, 0], [0.4, 0.45], [1.5, 0.95], [1.65, 1.3], [1.5, 1.3], [1.3, 1.05], [0, 0.95]], 40), gold, 0, 0.5, 0, 1, 1, 1, g);
      mesh(new THREE.ConeGeometry(1.15, 1, 32), solid(0xf6b10a, { roughness: 1, emissive: 0x6a3c00 }), 0, 2.05, 0, 1, 1, 1, g);
      for (let k = -4; k <= 4; k++) {
        const top = new THREE.Vector3(k * 0.55, 7, -1.2);
        s.garland(top, new THREE.Vector3(k * 0.55, 3.6 + Math.abs(k) * 0.12, -1.2), 0, g);
      }
    },
    mehendi: (g) => {
      const art = paint(512, 512, (c) => {
        c.translate(256, 256);
        c.strokeStyle = c.fillStyle = "#f4d99a";
        c.lineWidth = 5;
        for (const r of [70, 130, 190, 244]) { c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke(); }
        for (let k = 0; k < 16; k++) {
          c.rotate(Math.PI / 8);
          c.beginPath(); c.moveTo(0, -130); c.bezierCurveTo(48, -170, 22, -236, -8, -212); c.bezierCurveTo(-30, -190, -4, -176, 4, -190); c.stroke();
          c.beginPath(); c.ellipse(0, -100, 12, 27, 0, 0, Math.PI * 2); c.fill();
          c.beginPath(); c.arc(0, -160, 7, 0, Math.PI * 2); c.fill();
        }
      });
      const disc = new THREE.Group();
      disc.position.set(0, 2.6, 0);
      g.add(disc);
      mesh(new THREE.CircleGeometry(1.9, 64), solid(0x14503a, { roughness: 0.5 }), 0, 0, 0, 1, 1, 1, disc);
      mesh(new THREE.PlaneGeometry(3.7, 3.7), new THREE.MeshBasicMaterial({ map: art, transparent: true }), 0, 0, 0.02, 1, 1, 1, disc);
      mesh(new THREE.TorusGeometry(1.95, 0.1, 10, 64), gold, 0, 0, 0, 1, 1, 1, disc);
      spinners.push(disc);
      scatter(petal, leaf, 90, (d, k) => {
        const side = k % 2 ? 1 : -1;
        d.position.set(side * (2 + random() * 0.8), 0.4 + random() * 3.6, -0.6 + random() * 0.8);
        d.rotation.set(random(), random(), side * -(0.4 + random()));
        d.scale.setScalar(0.45 + random() * 0.4);
      }, g);
    },
    sangeet: (g) => {
      const skin = solid(0xf1dcb8, { roughness: 0.7 });
      const drum = lathe([[0.55, 0], [0.74, 0.35], [0.8, 0.8], [0.74, 1.25], [0.55, 1.6]], 28);
      for (const [x, colour, tilt] of [[-0.95, 0x8a1f4f, 0.35], [0.95, 0x1f5f8a, -0.35]]) {
        const dhol = new THREE.Group();
        dhol.position.set(x, 1.25, 0);
        dhol.rotation.set(0, 0, Math.PI / 2 + tilt);
        g.add(dhol);
        mesh(drum, solid(colour, { roughness: 0.3, metalness: 0.4, side: THREE.DoubleSide }), 0, -0.8, 0, 1, 1, 1, dhol);
        for (const y of [-0.8, 0.8]) {
          mesh(new THREE.CircleGeometry(0.55, 28), skin, 0, y, 0, 1, 1, 1, dhol).rotation.x = y < 0 ? Math.PI / 2 : -Math.PI / 2;
          mesh(new THREE.TorusGeometry(0.57, 0.05, 8, 28), gold, 0, y, 0, 1, 1, 1, dhol).rotation.x = Math.PI / 2;
        }
      }
      [0xff5ea8, 0x5ad1ff, 0xffd257, 0x9b7bff, 0xff8a4c].forEach((colour, k) => {
        const y = 3.5 + (k % 2) * 0.9;
        const x = (k - 2) * 0.95;
        mesh(new THREE.CylinderGeometry(0.012, 0.012, 7 - y, 4), gold, x, (7 + y) / 2, -0.4, 1, 1, 1, g);
        mesh(diamond, solid(colour, { emissive: colour, emissiveIntensity: 0.8, roughness: 0.2 }), x, y, -0.4, 0.28, 0.42, 0.28, g);
        const light = glow(colour, 1.5, g);
        light.position.set(x, y, -0.4);
      });
    },
    phere: (g) => {
      for (const x of [-1.5, 1.5]) for (const z of [-1, 1]) mesh(columnGeometry, gold, x, 0.5, z, 0.65, 0.95, 0.65, g);
      mesh(new THREE.BoxGeometry(3.6, 0.22, 2.6), paleGold, 0, 4.1, 0, 1, 1, 1, g);
      mesh(lathe([[1.5, 0], [1.55, 0.35], [1.2, 0.85], [0.5, 1.15], [0.12, 1.45], [0, 1.5]], 32), solid(0x9b1c31, { roughness: 0.35, metalness: 0.5 }), 0, 4.2, 0, 1, 1, 0.75, g);
      mesh(new THREE.SphereGeometry(0.16, 14, 10), paleGold, 0, 5.85, 0, 1, 1, 1, g);
      for (const x of [-1.5, 0]) s.garland(new THREE.Vector3(x, 3.95, 1.05), new THREE.Vector3(x + 1.5, 3.95, 1.05), 0.3, g);
      mesh(new THREE.CylinderGeometry(0.62, 0.45, 0.45, 4), solid(0x8a4226), 0, 0.72, 0.2, 1, 1, 1, g).rotation.y = Math.PI / 4;
      for (let k = 0; k < 9; k++) flame((random() - 0.5) * 0.5, 0.95 + random() * 0.35, 0.2 + (random() - 0.5) * 0.3, g, 1 - k * 0.06);
    },
    reception: (g) => {
      mesh(columnGeometry, gold, 0, 0.5, 0, 0.8, 0.85, 0.8, g);
      [[1.7, 1.7, 12], [1.2, 2.7, 9], [0.7, 3.65, 6]].forEach(([r, y, count]) => {
        mesh(new THREE.TorusGeometry(r, 0.05, 8, 48), gold, 0, y, 0, 1, 1, 1, g).rotation.x = Math.PI / 2;
        for (let k = 0; k < count; k++) {
          const a = (k / count) * Math.PI * 2;
          mesh(diyaGeometry, paleGold, Math.cos(a) * r, y, Math.sin(a) * r, 1, 1, 1, g);
          flame(Math.cos(a) * r, y + 0.09, Math.sin(a) * r, g, 0.55);
          mesh(diamond, mirror, Math.cos(a) * r, y - 0.28, Math.sin(a) * r, 0.05, 0.16, 0.05, g);
        }
      });
      lotus(0, 3.75, 0, 0.6, 0xfff1d0, g);
    },
    gallery: (g) => {
      const glass = solid(0x1d5a57, { metalness: 0.9, roughness: 0.15 });
      const frame = new THREE.Shape(outline.map((p) => new THREE.Vector2(p.x * 0.42, p.y * 0.42)));
      const pane = new THREE.ShapeGeometry(frame);
      for (const [x, z, turn] of [[-1.7, 0.2, 0.35], [0, -0.6, 0], [1.7, 0.2, -0.35]]) {
        const stand = new THREE.Group();
        stand.position.set(x, 0.55, z);
        stand.rotation.y = turn;
        g.add(stand);
        mesh(pane, glass, 0, 0, 0, 1, 1.25, 1, stand);
        mesh(rimGeometry, gold, 0, 0, 0, 0.42, 0.525, 1, stand);
      }
    },
    rsvp: (g) => {
      const ring = new THREE.Group();
      ring.position.y = 2.7;
      g.add(ring);
      for (const [r, count] of [[1.9, 30], [1.35, 20]]) {
        mesh(new THREE.TorusGeometry(r, 0.05, 8, 64), gold, 0, 0, 0, 1, 1, 1, ring);
        for (let k = 0; k < count; k++) {
          const a = (k / count) * Math.PI * 2;
          mesh(diamond, mirror, Math.cos(a) * (r + 0.18), Math.sin(a) * (r + 0.18), 0, 0.07, 0.07, 0.04, ring);
        }
      }
      spinners.push(ring);
      lotus(0, 2.5, 0.2, 1.1, 0xffb13b, g).rotation.x = Math.PI / 2;
    },
  };

  const dressed: (Mood | undefined)[] = [];
  const decor: (THREE.Group | undefined)[] = [];
  function dress(i: number, mood: Mood) {
    if (i >= ROOMS || dressed[i] === mood) return;
    if (decor[i]) rooms[i].remove(decor[i]!);
    const group = new THREE.Group();
    group.position.z = -ROOM * 0.55;
    rooms[i].add(group);
    mesh(plinth, ivory, 0, 0, 0, 1, 1, 1, group);
    build[mood](group);
    decor[i] = group;
    dressed[i] = mood;
  }
  dress(0, "welcome");

  // ---------------------------------------------------------------- the doors
  // Carved lattice: interlaced eight-petal flowers in gold on the dark leaf.
  const jaali = paint(256, 256, (c) => {
    c.strokeStyle = "#f0cd7a";
    c.lineWidth = 6;
    for (const [x, y] of [[128, 128], [0, 0], [256, 0], [0, 256], [256, 256]]) {
      c.save();
      c.translate(x, y);
      for (let k = 0; k < 8; k++) {
        c.rotate(Math.PI / 4);
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(34, -46, 0, -92);
        c.quadraticCurveTo(-34, -46, 0, 0);
        c.stroke();
      }
      c.beginPath();
      c.arc(0, 0, 112, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }
  });
  jaali.wrapS = jaali.wrapT = THREE.RepeatWrapping;
  jaali.repeat.set(1.3, 1.3);
  jaali.anisotropy = 8;
  const lattice = new THREE.MeshStandardMaterial({ map: jaali, transparent: true, metalness: 0.85, roughness: 0.3 });
  const leafWood = solid(0x3d1230, { roughness: 0.35, metalness: 0.5 });

  const doors = [-1, 1].map((side) => {
    const hinge = new THREE.Group();
    hinge.position.set(side * HALF, 0, 0.5);
    scene.add(hinge);
    const panel = new THREE.Shape();
    panel.moveTo(0, 0);
    panel.lineTo(-side * HALF, 0);
    right.slice().reverse().forEach((p) => panel.lineTo(side * p.x - side * HALF, p.y));
    panel.lineTo(0, 0);
    mesh(new THREE.ExtrudeGeometry(panel, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }), leafWood, 0, 0, 0, 1, 1, 1, hinge);
    mesh(new THREE.ShapeGeometry(panel), lattice, 0, 0, 0.19, 1, 1, 1, hinge);
    // Studded rails frame the carving.
    for (const y of [0.18, 1.25, 3.75]) {
      mesh(new THREE.BoxGeometry(HALF, 0.16, 0.08), gold, -side * HALF / 2, y, 0.2, 1, 1, 1, hinge);
      for (let x = 0.22; x < HALF; x += 0.36) mesh(new THREE.SphereGeometry(0.05, 10, 6), paleGold, -side * x, y, 0.26, 1, 1, 1, hinge);
    }
    mesh(new THREE.BoxGeometry(0.12, 5.4, 0.08), gold, -side * (HALF - 0.06), 2.7, 0.2, 1, 1, 1, hinge);
    // Half a lotus medallion on each leaf; together they make the seal.
    const half = -side * HALF;
    mesh(new THREE.CircleGeometry(0.62, 40, side * Math.PI / 2, Math.PI), leafWood, half, 2.5, 0.27, 1, 1, 1, hinge);
    for (const r of [0.64, 0.42]) mesh(new THREE.TorusGeometry(r, 0.05, 8, 40, Math.PI), paleGold, half, 2.5, 0.29, 1, 1, 1, hinge).rotation.z = side * Math.PI / 2;
    for (let k = 0; k <= 4; k++) {
      const a = (k / 4) * Math.PI;
      const leafHolder = new THREE.Group();
      leafHolder.position.set(half, 2.5, 0.31);
      leafHolder.rotation.z = side > 0 ? a : -a;
      hinge.add(leafHolder);
      mesh(petal, paleGold, 0, 0.06, 0, 0.36, 0.36, 0.36, leafHolder);
    }
    return { hinge, side };
  });

  // Gold dust in the air.
  const dust = 260;
  const motes = scatter(diamond, new THREE.MeshBasicMaterial({ color: 0xffe2a0 }), dust, (d) => {
    d.position.set((random() - 0.5) * 8, random() * 7, 4 - random() * 22);
    d.scale.setScalar(0.008 + random() * 0.014);
  });
  motes.frustumCulled = false;
  s.petals([0xff6f8a, 0xffb13b], 26);

  const colour = new THREE.Color(LIGHT.welcome);
  const api = s.run(({ time, delta, stop, opened }) => {
    const swing = opened < 0 ? 0 : clamp01(opened / 2.2);
    const eased = swing * swing * (3 - 2 * swing);
    doors.forEach(({ hinge, side }) => (hinge.rotation.y = side * eased * 1.75));

    const z = -stop * ROOM + 5.6 + (1 - eased) * 3.2;
    camera.position.set(Math.sin(time * 0.25) * 0.18, 2.5 + Math.sin(time * 0.4) * 0.05, z);
    camera.lookAt(0, 1.55, z - 9);
    // The guest walks straight through each chamber, so its centrepiece sinks away first.
    decor.forEach((group, i) => {
      if (!group) return;
      const ahead = z - (-i * ROOM - ROOM * 0.55);
      const size = clamp01((ahead - 4.5) / 4.5);
      group.scale.setScalar(Math.max(0.001, size));
      group.visible = size > 0;
    });
    motes.position.z = -stop * ROOM;

    const at = Math.round(stop);
    rooms.forEach((room, i) => (room.visible = i >= Math.floor(stop) - 0 && i <= at + 2));
    colour.lerp(new THREE.Color(LIGHT[dressed[at] ?? "welcome"]), Math.min(1, delta * 2));
    keyLight.color.copy(colour);
    keyLight.position.set(0, 5.2, z - 8);
    fillLight.color.copy(colour);
    fillLight.position.set(2.6, 1.4, z - 6);

    spinners.forEach((item) => (item.rotation.z = time * 0.08));
    flames.forEach(({ sprite, phase, size }) => sprite.scale.setScalar(size * (0.9 + Math.sin(time * 9 + phase) * 0.1)));
  });

  return {
    ...api,
    rooms: (moods) => moods.forEach((name, i) => dress(i, moodOf(name))),
    dispose: () => {
      environment.dispose();
      pmrem.dispose();
      api.dispose();
    },
  };
}
