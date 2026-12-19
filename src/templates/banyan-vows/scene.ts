import * as THREE from "three";
import { clamp01, createStage, type SceneApi } from "@/templates/kit/stage";

/**
 * Banyan Vows: one great banyan at twilight. Opening it unfurls wish ribbons
 * and warms the hanging lanterns; each chapter circles the tree.
 */
export function startBanyan(host: HTMLElement): SceneApi {
  const s = createStage(host, 4111, ["#08131c", "#173a3c", "#c9804f", "#2a2016"], 0.8);
  const { scene, camera, random, solid, mesh, glow, scatter } = s;
  scene.fog = new THREE.Fog(0x1c2a1e, 20, 55);
  scene.add(new THREE.HemisphereLight(0xbfe3c4, 0x3a2410, 1.5));
  const dusk = new THREE.DirectionalLight(0xffc27a, 1.8);
  dusk.position.set(-6, 5, 4);
  scene.add(dusk);

  const bark = solid(0x5a4030);
  const soil = solid(0x35311f);
  const trunk = new THREE.CylinderGeometry(0.6, 1, 1, 9);
  const leaf = new THREE.IcosahedronGeometry(1, 0);

  mesh(new THREE.CircleGeometry(40, 48), soil).rotation.x = -Math.PI / 2;
  // A stone sitting platform around the roots.
  mesh(new THREE.CylinderGeometry(3.1, 3.3, 0.45, 24), solid(0x8a7358), 0, 0.22, 0);

  // Braided trunk: several leaning stems.
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const stem = mesh(trunk, bark, Math.cos(a) * 0.55, 2.3, Math.sin(a) * 0.55, 0.45, 4.6, 0.45);
    stem.rotation.set(Math.sin(a) * 0.09, 0, -Math.cos(a) * 0.09);
  }
  // Boughs reaching out, each with an aerial root dropping to the ground.
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + random() * 0.3;
    const reach = 3 + random() * 2.2;
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 3.4, 0),
      new THREE.Vector3(Math.cos(a) * reach * 0.5, 5.4, Math.sin(a) * reach * 0.5),
      new THREE.Vector3(Math.cos(a) * reach, 4.6 + random(), Math.sin(a) * reach),
    );
    mesh(new THREE.TubeGeometry(curve, 16, 0.14, 6), bark);
    const tip = curve.getPoint(0.82);
    mesh(trunk, bark, tip.x, tip.y / 2, tip.z, 0.06, tip.y, 0.06);
  }

  const greens = [0x2f6b3a, 0x3f8246, 0x24542f, 0x5b8f3e].map((c) => new THREE.Color(c));
  scatter(leaf, solid(0xffffff), 1500, (d, i) => {
    const a = random() * Math.PI * 2;
    const r = Math.sqrt(random()) * 5.6;
    d.position.set(Math.cos(a) * r, 5.2 + random() * 1.9 - r * 0.13, Math.sin(a) * r);
    d.scale.set(0.34, 0.16, 0.34);
    d.rotation.set(random(), random() * 3, random());
    return greens[i % greens.length];
  });

  // Marigold strings swagged from bough to bough around the sitting stone.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const b = ((i + 1) / 12) * Math.PI * 2;
    s.garland(new THREE.Vector3(Math.cos(a) * 3.9, 4.3, Math.sin(a) * 3.9), new THREE.Vector3(Math.cos(b) * 3.9, 4.3, Math.sin(b) * 3.9), 0.55);
  }

  // A rangoli ringing the platform.
  const rangoli = s.paint(512, 512, (c) => {
    c.translate(256, 256);
    const ring = (count: number, radius: number, size: number, colour: string) => {
      c.fillStyle = colour;
      for (let i = 0; i < count; i++) {
        c.save();
        c.rotate((i / count) * Math.PI * 2);
        c.beginPath();
        c.ellipse(0, -radius, size * 0.55, size, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    };
    ring(40, 236, 18, "#e8a83a");
    ring(40, 206, 10, "#f4e3b0");
    ring(28, 180, 20, "#c8456a");
  });
  mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshBasicMaterial({ map: rangoli, transparent: true, opacity: 0.85 }), 0, 0.03, 0).rotation.x = -Math.PI / 2;
  const diyaFlames = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.1, 10), bark, Math.cos(a) * 3.55, 0.08, Math.sin(a) * 3.55);
    const flame = glow(0xff9a2e, 0.6);
    flame.position.set(Math.cos(a) * 3.55, 0.27, Math.sin(a) * 3.55);
    return flame;
  });

  // Far hills, a moon and stars behind the tree.
  const hillShape = new THREE.ConeGeometry(1, 1, 7);
  const farHill = new THREE.MeshBasicMaterial({ color: 0x1d3a3a, fog: false });
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + random() * 0.2;
    mesh(hillShape, farHill, Math.cos(a) * 48, 0, Math.sin(a) * 48, 9 + random() * 6, 5 + random() * 6, 9);
  }
  mesh(new THREE.SphereGeometry(1.7, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff1cf, fog: false }), -18, 17, -34);
  s.stars(320);
  s.petals([0xe8a83a, 0xf4e3b0, 0xc8456a], 60);

  // Wish ribbons: rolled short until the tree is opened.
  const ribbonShape = new THREE.PlaneGeometry(0.09, 1);
  ribbonShape.translate(0, -0.5, 0);
  const hues = [0xd9342b, 0xf2a51f, 0xe05a86, 0xf4e3b0];
  const ribbons = Array.from({ length: 160 }, (_, i) => {
    const a = random() * Math.PI * 2;
    const r = 1.6 + random() * 3.6;
    const ribbon = mesh(
      ribbonShape, solid(hues[i % hues.length], { side: THREE.DoubleSide, emissive: hues[i % hues.length], emissiveIntensity: 0.25 }),
      Math.cos(a) * r, 4.7 + random() * 0.7 - r * 0.08, Math.sin(a) * r,
    );
    return { ribbon, length: 0.6 + random() * 1.1, phase: random() * 6 };
  });

  const paper = new THREE.MeshBasicMaterial({ color: 0xffb65c });
  const lanternShape = new THREE.SphereGeometry(0.2, 12, 10);
  const cord = solid(0x241a10);
  const lanterns = Array.from({ length: 26 }, () => {
    const a = random() * Math.PI * 2;
    const r = 2 + random() * 3.2;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const y = 2.6 + random() * 1.6;
    mesh(trunk, cord, x, (y + 4.8) / 2, z, 0.012, 4.8 - y, 0.012);
    mesh(lanternShape, paper, x, y, z, 1, 1.25, 1);
    const light = glow(0xffa030, 1.4);
    light.position.set(x, y, z);
    return light;
  });

  const fireflies = Array.from({ length: 70 }, () => {
    const dot = glow(0xd8ff7a, 0.16);
    return { dot, a: random() * 6.28, r: 1 + random() * 7, y: random() * 4, phase: random() * 6 };
  });

  return s.run(({ time, stop, opened, final }) => {
    const unfurl = opened < 0 ? 0 : clamp01(opened / 3.5);
    ribbons.forEach(({ ribbon, length, phase }) => {
      ribbon.scale.y = 0.12 + (length - 0.12) * unfurl;
      ribbon.rotation.z = Math.sin(time * 1.3 + phase) * 0.16 * unfurl;
      ribbon.rotation.y = phase + time * 0.1;
    });
    diyaFlames.forEach((flame, i) => {
      flame.material.opacity = clamp01(unfurl * 3 - i / 16) * (0.85 + Math.sin(time * 8 + i) * 0.15);
    });
    lanterns.forEach((light, i) => {
      light.material.opacity = 0.18 + 0.82 * clamp01(unfurl * 2 - i / 26);
    });
    fireflies.forEach(({ dot, a, r, y, phase }) => {
      const turn = a + time * 0.12;
      dot.position.set(Math.cos(turn) * r, 0.5 + y + Math.sin(time + phase) * 0.4 + (final ? 1 : 0), Math.sin(turn) * r);
      dot.material.opacity = opened < 0 ? 0 : 0.5 + Math.sin(time * 3 + phase) * 0.5;
    });

    const angle = stop * 0.78 + Math.sin(time * 0.15) * 0.06;
    const distance = camera.aspect < 1 ? 14 : 12;
    camera.position.set(Math.sin(angle) * distance, 2.6, Math.cos(angle) * distance);
    camera.lookAt(0, opened < 0 ? 3.1 : 2.1, 0);
  });
}
