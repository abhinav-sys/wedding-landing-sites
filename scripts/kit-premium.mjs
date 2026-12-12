#!/usr/bin/env node
/**
 * Premium art kit (`npm run kit:premium <id> [--only=gate-doors,seal]`).
 * Generates bespoke painted assets for one template into public/templates/<id>/art/
 * as .avif + .webp, then refreshes hero/pavilion kit files used by the kernel.
 *
 * Each template has a locked style (palette, material, light) so the set reads as one world.
 * Sources are generated, then resized to the budgets enforced by template:check.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const id = process.argv[2];
if (!id || !/^[a-z0-9-]+$/.test(id)) {
  console.error("Usage: npm run kit:premium <id> [--only=gate-doors,seal,deity]");
  process.exit(1);
}
const onlyArg = process.argv.find((a) => a.startsWith("--only="));
const only = onlyArg ? new Set(onlyArg.slice(7).split(",").filter(Boolean)) : null;

const STYLES = {
  "sindoor-maroon": {
    seed: 1107,
    lock: "luxury Indian wedding invitation illustration, painterly photoreal, deep sindoor maroon and antique gold, warm candlelight, blush pink florals, cream silk",
    doors: "symmetrical full-bleed closed double doors of deep maroon lacquer with raised embossed gold floral relief, large peonies and curling vines, scalloped gold arch border, rich velvet texture, centered seam",
    deity: "radiant antique-gold statue of Lord Ganesha seated on a lotus, ornate halo, warm divine glow, soft blush background",
    garland: "horizontal garland of blush peonies, pink roses and green leaves draped across the top",
    closing: "gilded marble wedding pavilion with carved arches, gold filigree, glowing brass diyas, soft ivory background, no people",
    hero: "opulent maroon and gold Indian wedding courtyard at dusk, marigold garlands, brass lamps, no text",
    scenes: {
      haldi: "joyful haldi ceremony, women in yellow applying turmeric, marigold canopy, palace courtyard",
      mehendi: "close-up of ornate bridal hands with dark henna mehndi and gold bangles holding blush pink flowers over maroon silk, warm candlelight, no faces",
      sangeet: "sangeet night, dancers in jewel tones, string lights, palace terrace, festive",
      pheras: "wedding pheras around a sacred fire, bride and groom in red and gold, flower mandap",
      reception: "elegant wedding reception, floral stage, warm lamps, guests celebrating",
    },
  },
  "rajasthani-palace": {
    seed: 2203,
    lock: "luxury Rajasthani wedding invitation illustration, painterly photoreal, pink sandstone, saffron, terracotta and antique gold, desert sunset light",
    doors: "symmetrical full-bleed closed jharokha palace doors of carved pink sandstone with gold inlay, jaali lattice, saffron and terracotta, centered seam",
    deity: "sculpted antique brass statue of Lord Ganesha seated on a lotus pedestal, ornate carved arch halo, warm candlelight, sandstone niche, crisp sculpture",
    garland: "horizontal floral garland of bright orange saffron marigolds and green mango leaves isolated on pure solid white background, top border",
    closing: "pink sandstone palace pavilion with jharokha windows and gold domes at sunset",
    hero: "Rajasthani pink palace courtyard at desert sunset, jharokha arches, marigolds, brass diyas, no text",
    scenes: {
      haldi: "Rajasthani haldi in a sandstone courtyard, turmeric bowls, marigold garlands, women in yellow",
      mehendi: "Rajasthani mehendi under a saffron canopy, henna, women in bandhani, palace arches",
      sangeet: "Rajasthani sangeet with folk dancers, dhol, lanterns, palace terrace at night",
      pheras: "royal Rajasthani wedding mandap in pink sandstone palace courtyard, glowing sacred fire, saffron marigold garlands, brass kalash, sunset light, no horse, no people",
      reception: "royal Rajasthani reception in a sandstone courtyard, chandeliers, floral stage",
    },
  },
  "anand-karaj": {
    seed: 3301,
    lock: "serene Sikh wedding invitation illustration, painterly photoreal, deep navy, saffron and antique gold, soft morning light, no idols, no deities, no statues",
    doors: "symmetrical full-bleed closed ceremonial doors of deep navy with gold phulkari floral embroidery pattern and saffron accents, centered seam, elegant",
    deity: "luminous golden Ik Onkar sacred symbol glowing softly above white marble, navy and saffron light, reverent, no idols",
    garland: "horizontal garland of white jasmine, saffron marigolds and gold leaves across the top",
    closing: "serene white marble gurdwara dome with gold finial, navy sky, soft morning light, no idols",
    hero: "white marble gurdwara courtyard at morning, saffron flags, gold dome, navy shadows, no people faces required, no text, no idols",
    scenes: {
      haldi: "Sikh wedding courtyard celebration, saffron and gold silk drapes, brass thali with yellow turmeric and marigolds, white marble, no people, no western dress, no idols",
      mehendi: "close-up of bride hands with intricate dark henna mehndi resting on navy and saffron embroidered phulkari silk, jasmine buds, warm light, no faces, no text, no idols",
      sangeet: "Sikh wedding sangeet, bhangra dancers in saffron and navy, dhol, warm lights, no idols",
      pheras: "Anand Karaj ceremony, Guru Granth Sahib under a canopy, couple circling, white marble, saffron flowers, reverent, no idols",
      reception: "grand Sikh wedding reception hall, navy velvet drapes, gold chandeliers, white floral stage, glowing lamps, warm festive evening, no idols, no people",
    },
  },
  "kerala-temple": {
    seed: 4409,
    lock: "Kerala wedding invitation illustration, painterly photoreal, deep green, kasavu gold and ivory, monsoon light, brass lamps",
    doors: "symmetrical full-bleed closed carved teak temple doors, deep green and kasavu gold, brass studs, banana leaf motifs, centered seam",
    deity: "tall brass Kerala nilavilakku oil lamp with glowing flames, jasmine garland, deep green backdrop, sacred",
    garland: "horizontal garland of white jasmine, green mango leaves and gold kasavu edging across the top",
    closing: "Kerala temple gopuram and brass lamps reflected in still water, ivory and gold",
    hero: "Kerala temple courtyard with brass lamps, jasmine, coconut palms and kasavu silk tones, no text",
    scenes: {
      haldi: "Kerala wedding turmeric ritual in a courtyard, brass vessels, jasmine, ivory and gold",
      mehendi: "close-up of Kerala bridal hands with intricate henna mehndi, gold bangles, fresh white jasmine garlands and glowing brass nilavilakku lamp, full-bleed, no border, no frame",
      sangeet: "Kerala temple courtyard celebration at dusk, warm glowing brass oil lamps, traditional chenda drums, hanging jasmine garlands, lush green palms, no western dress, no people",
      pheras: "Kerala Hindu wedding mandap with sacred fire, glowing brass nilavilakku lamps, coconut palm decor, ivory and gold kasavu silk drapes, jasmine flowers, no frame, no text, no people",
      reception: "Kerala wedding feast sadya mood, banana leaves, lamps, floral decor, warm light",
    },
  },
  "mughal-marble": {
    seed: 5513,
    lock: "Mughal wedding invitation illustration, painterly photoreal, ivory marble, emerald, ruby and antique gold, pietra dura inlay, soft daylight",
    doors: "symmetrical full-bleed closed ivory marble palace doors with emerald and gold pietra dura floral inlay, pointed arch, centered seam",
    deity: "elegant golden crescent and geometric star ornament glowing on ivory marble, emerald inlay, no idols, refined",
    garland: "horizontal garland of white roses, emerald leaves and gold thread across the top",
    closing: "ivory marble Mughal pavilion with emerald inlay and a reflecting pool, soft daylight",
    hero: "Mughal marble charbagh garden, reflecting pool, emerald cypress, ivory domes, no text",
    scenes: {
      haldi: "festive courtyard celebration with marigold and ivory marble, gold vessels, emerald accents",
      mehendi: "close-up of ornate henna-painted hands with emerald and gold bangles on ivory silk, white jasmine flowers, marble courtyard light, no faces",
      sangeet: "Mughal marble palace courtyard at night, glowing warm brass lanterns, emerald velvet drapes, crystal chandeliers, carved marble arches, festive evening, no people",
      pheras: "nikah ceremony setting in a marble hall, floral canopy, ivory, emerald and gold, respectful, no faces required",
      reception: "Mughal wedding reception, marble hall, chandeliers, white and emerald flowers",
    },
  },
  "lotus-pond": {
    seed: 6619,
    lock: "serene lotus pond wedding invitation illustration, painterly photoreal, soft pink lotus, mist green, ivory and antique gold, dusk mist",
    doors: "symmetrical full-bleed closed garden doors painted with pink lotus blossoms and gold linework on mist green, centered seam",
    deity: "radiant antique-gold statue of Lord Ganesha seated on a pink lotus, soft mist, serene glow",
    garland: "horizontal garland of pink lotus buds, white blossoms and lily pads across the top",
    closing: "white pavilion on a lotus pond at dusk, pink water lilies, soft mist, gold light",
    hero: "single seamless view of a tranquil lotus pond at dusk with a glowing marble pavilion, blooming pink water lilies, mist, golden reflections, no split frame, no text",
    scenes: {
      haldi: "brass urli bowls filled with yellow turmeric and floating marigold petals beside a misty lotus pond, pink lilies, warm morning glow, no people",
      mehendi: "close-up of bridal hands with dark henna mehndi holding pink lotus buds over pastel silk beside a tranquil lily pond, soft mist, no text, no paper",
      sangeet: "evening celebration by a lotus pond, lanterns on water, dancers, soft pink light",
      pheras: "wedding pheras by a lotus pond, sacred fire, floral mandap, pink lotus garlands",
      reception: "reception pavilion over a lotus pond, fairy lights, pink and ivory flowers",
    },
  },
  "minimal-floral": {
    seed: 7723,
    lock: "minimal modern wedding invitation illustration, painterly soft photoreal, blush pink, ivory, sage and champagne gold, airy daylight",
    doors: "symmetrical full-bleed closed pale ivory doors with delicate blush floral line art and champagne gold edges, centered seam, airy",
    deity: "sculpted antique gold floral lotus medallion with a single glowing brass oil diya on soft blush ivory marble, minimal luxury, no stationery, no paper card, no text",
    garland: "horizontal garland of blush roses, white ranunculus and sage leaves across the top",
    closing: "airy white floral arch with blush roses and champagne light, minimal and elegant",
    hero: "minimal floral wedding setting, blush roses, ivory drapes, soft daylight, no text",
    scenes: {
      haldi: "sunlit ivory marble courtyard table with brass bowls of bright yellow turmeric, blush roses and marigold garlands, linen drapes, no paper, no cards, no text",
      mehendi: "minimal mehendi, henna hands, blush roses, ivory table, soft light",
      sangeet: "modern sangeet, fairy lights, blush florals, elegant dancers",
      pheras: "minimal wedding ceremony, white floral arch, soft candles, blush roses",
      reception: "minimal reception tablescape, blush roses, champagne glasses, warm candles",
    },
  },
  "peacock-garden": {
    seed: 8831,
    lock: "Mughal miniature peacock garden wedding illustration, painterly photoreal, jewel teal, emerald, ivory and antique gold, twilight",
    doors: "symmetrical full-bleed closed jewel-teal garden gates with gold jaali, peacock feather motifs and ivory florals, centered seam",
    deity: "radiant antique-gold statue of Lord Ganesha seated on a lotus, jewel teal backdrop, warm lantern glow",
    garland: "horizontal floral garland of white jasmine blossoms, green leaves and subtle teal-gold accents isolated on a pure solid white background, no green backdrop, no text",
    closing: "twilight garden pavilion with peacocks, gold lanterns and a lotus pond, jewel teal",
    hero: "twilight peacock garden with gold lanterns, jasmine, lotus pond, jewel teal, no text",
    scenes: {
      haldi: "haldi in a teal garden courtyard, marigolds, brass bowls, twilight lanterns",
      mehendi: "mehendi in a peacock garden, henna, emerald silk, jasmine",
      sangeet: "sangeet under garden lanterns, dancers, jewel tones, peacocks in the distance",
      pheras: "wedding pheras in a garden mandap, sacred fire, teal and gold florals",
      reception: "garden reception at twilight, gold lanterns, ivory flowers, teal drapes",
    },
  },
};

const style = STYLES[id];
if (!style) {
  console.error(`No premium style lock for ${id}`);
  process.exit(1);
}

const outDir = path.join(ROOT, "public", "templates", id, "art");
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(path.join(ROOT, "public", "templates", id, "scenes"), { recursive: true });
fs.mkdirSync(path.join(ROOT, "public", "templates", id, "ui"), { recursive: true });
fs.mkdirSync(path.join(ROOT, "public", "templates", id, "demo"), { recursive: true });

const ASSETS = [
  { name: "gate-doors", w: 720, h: 1280, prompt: `Flat frontal invitation cover, closed double doors filling the entire frame edge to edge, no perspective, no open doorway, no room behind. ${style.doors}. ${style.lock}. No text, no letters, no watermark, no people.` },
  { name: "seal", w: 512, h: 512, prompt: `Single circular antique gold wax seal centered, embossed lotus, metallic, plain matching background, no lettering, no inscriptions, no words, no text.` },
  { name: "deity", w: 720, h: 900, prompt: `${style.deity}. ${style.lock}. No text, no letters, no watermark.` },
  { name: "garland", w: 1200, h: 520, prompt: `${style.garland}, botanical illustration, flowers only, isolated on a plain white background, no fabric, no paper, no text.` },
  { name: "door-pattern", w: 720, h: 1280, prompt: `Seamless repeating ornate embossed antique gold floral damask wallpaper fabric texture filling entire frame edge to edge, pure abstract textile motif only, dark jewel tone and gold leaf filigree, no wedding card, no paper, no border, no door, no room, no text, no letters, no writing.` },
  { name: "hero", w: 900, h: 1400, prompt: `${style.hero}. ${style.lock}. No text, no letters, no watermark.` },
  { name: "closing", w: 900, h: 1100, prompt: `${style.closing}. ${style.lock}. No text, no letters, no watermark.` },
  ...Object.entries(style.scenes).map(([key, prompt]) => ({
    name: `scene-${key}`,
    w: 900,
    h: 1100,
    prompt: `${prompt}. ${style.lock}. Painterly wedding scene, no text, no letters, no watermark.`,
  })),
];

async function fetchImage(prompt, w, h, seed) {
  const url =
    "https://image.pollinations.ai/prompt/" +
    encodeURIComponent(prompt) +
    `?width=${w}&height=${h}&nologo=true&model=flux&seed=${seed}&enhance=true`;
  let lastErr;
  for (let attempt = 0; attempt < 8; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(120000) });
      if (res.status === 402) {
        await new Promise((r) => setTimeout(r, 46000));
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 4000) throw new Error(`tiny response ${buf.length}`);
      return buf;
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
    }
  }
  throw lastErr;
}

async function writePair(buf, base, width, height) {
  const meta = await sharp(buf).metadata();
  const cropH = Math.max(1, Math.round((meta.height || height) * 0.94));
  const img = sharp(buf)
    .extract({ left: 0, top: 0, width: meta.width || width, height: cropH })
    .resize({ width, height, fit: "cover", position: "centre" });
  const raw = await img.toBuffer();
  await sharp(raw).webp({ quality: 76 }).toFile(`${base}.webp`);
  await sharp(raw).avif({ quality: 52 }).toFile(`${base}.avif`);
}

async function composeDoors(patternPath, destBase) {
  const half = await sharp(patternPath).resize(360, 1280, { fit: "cover" }).png().toBuffer();
  const right = await sharp(half).flop().png().toBuffer();
  const relief = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280">
    <defs>
      <linearGradient id="goldBevel" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f7e3a1"/>
        <stop offset="45%" stop-color="#d4a74a"/>
        <stop offset="100%" stop-color="#8b6216"/>
      </linearGradient>
      <linearGradient id="seamShadow" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="rgba(0,0,0,0)"/>
        <stop offset="44%" stop-color="rgba(0,0,0,0.52)"/>
        <stop offset="50%" stop-color="rgba(0,0,0,0.82)"/>
        <stop offset="56%" stop-color="rgba(0,0,0,0.52)"/>
        <stop offset="100%" stop-color="rgba(0,0,0,0)"/>
      </linearGradient>
      <linearGradient id="outerVignette" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="rgba(0,0,0,0.42)"/>
        <stop offset="12%" stop-color="rgba(0,0,0,0.06)"/>
        <stop offset="88%" stop-color="rgba(0,0,0,0.06)"/>
        <stop offset="100%" stop-color="rgba(0,0,0,0.48)"/>
      </linearGradient>
      <radialGradient id="sealHalo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="rgba(246,226,164,0.22)"/>
        <stop offset="70%" stop-color="rgba(0,0,0,0.28)"/>
        <stop offset="100%" stop-color="rgba(0,0,0,0)"/>
      </radialGradient>
    </defs>

    <!-- Depth shading and vertical center seam -->
    <rect width="720" height="1280" fill="url(#outerVignette)"/>
    <rect x="332" y="0" width="56" height="1280" fill="url(#seamShadow)"/>

    <!-- Recessed outer door frames (shadow + gold bevel) -->
    <rect x="16" y="16" width="332" height="1248" rx="4" fill="none" stroke="rgba(0,0,0,0.55)" stroke-width="10"/>
    <rect x="372" y="16" width="332" height="1248" rx="4" fill="none" stroke="rgba(0,0,0,0.55)" stroke-width="10"/>
    <rect x="14" y="14" width="336" height="1252" rx="4" fill="none" stroke="url(#goldBevel)" stroke-width="4"/>
    <rect x="370" y="14" width="336" height="1252" rx="4" fill="none" stroke="url(#goldBevel)" stroke-width="4"/>

    <!-- Upper cusped arch panels: Left & Right -->
    <path d="M52 840 V260 C52 150 120 96 182 70 C244 96 312 150 312 260 V840 Z" fill="rgba(0,0,0,0.16)" stroke="rgba(0,0,0,0.6)" stroke-width="8"/>
    <path d="M52 840 V260 C52 150 120 96 182 70 C244 96 312 150 312 260 V840 Z" fill="none" stroke="url(#goldBevel)" stroke-width="3.5"/>
    <path d="M68 824 V268 C68 172 128 122 182 96 C236 122 296 172 296 268 V824 Z" fill="none" stroke="rgba(247,227,161,0.55)" stroke-width="1.5"/>

    <path d="M408 840 V260 C408 150 476 96 538 70 C600 96 668 150 668 260 V840 Z" fill="rgba(0,0,0,0.16)" stroke="rgba(0,0,0,0.6)" stroke-width="8"/>
    <path d="M408 840 V260 C408 150 476 96 538 70 C600 96 668 150 668 260 V840 Z" fill="none" stroke="url(#goldBevel)" stroke-width="3.5"/>
    <path d="M424 824 V268 C424 172 484 122 538 96 C592 122 652 172 652 268 V824 Z" fill="none" stroke="rgba(247,227,161,0.55)" stroke-width="1.5"/>

    <!-- Lower recessed coffer panels: Left & Right -->
    <rect x="52" y="878" width="260" height="330" rx="6" fill="rgba(0,0,0,0.18)" stroke="rgba(0,0,0,0.6)" stroke-width="7"/>
    <rect x="52" y="878" width="260" height="330" rx="6" fill="none" stroke="url(#goldBevel)" stroke-width="3.5"/>
    <rect x="68" y="894" width="228" height="298" rx="4" fill="none" stroke="rgba(247,227,161,0.5)" stroke-width="1.5"/>

    <rect x="408" y="878" width="260" height="330" rx="6" fill="rgba(0,0,0,0.18)" stroke="rgba(0,0,0,0.6)" stroke-width="7"/>
    <rect x="408" y="878" width="260" height="330" rx="6" fill="none" stroke="url(#goldBevel)" stroke-width="3.5"/>
    <rect x="424" y="894" width="228" height="298" rx="4" fill="none" stroke="rgba(247,227,161,0.5)" stroke-width="1.5"/>

    <!-- Center split bevel -->
    <line x1="357" y1="14" x2="357" y2="1266" stroke="url(#goldBevel)" stroke-width="2"/>
    <line x1="363" y1="14" x2="363" y2="1266" stroke="url(#goldBevel)" stroke-width="2"/>
    <line x1="360" y1="0" x2="360" y2="1280" stroke="#180a0c" stroke-width="2.5"/>
  </svg>`)).png().toBuffer();
  const composed = await sharp({
    create: { width: 720, height: 1280, channels: 3, background: "#241214" },
  })
    .composite([
      { input: half, left: 0, top: 0 },
      { input: right, left: 360, top: 0 },
      { input: relief, left: 0, top: 0 },
    ])
    .png()
    .toBuffer();
  await sharp(composed).webp({ quality: 78 }).toFile(`${destBase}.webp`);
  await sharp(composed).avif({ quality: 54 }).toFile(`${destBase}.avif`);
}

async function run() {
  const composeOnly = process.argv.includes("--compose-only");
  let i = 0;
  let generated = 0;
  for (const asset of ASSETS) {
    i += 1;
    if (composeOnly) continue;
    if (only && !only.has(asset.name)) continue;
    const existing = path.join(outDir, `${asset.name}.avif`);
    if (fs.existsSync(existing) && !process.argv.includes("--force")) {
      console.log(`kit:premium [${id}] ${asset.name} skip`);
      continue;
    }
    const seed = style.seed + i * 17;
    process.stdout.write(`kit:premium [${id}] ${asset.name}... `);
    if (generated > 0) await new Promise((r) => setTimeout(r, 46000));
    const buf = await fetchImage(asset.prompt, asset.w, asset.h, seed);
    const base = path.join(outDir, asset.name);
    await writePair(buf, base, asset.w, asset.h);
    generated += 1;
    const kb = (fs.statSync(`${base}.avif`).size / 1024).toFixed(0);
    console.log(`${kb} KB avif`);
  }

  const patternPath = path.join(outDir, "door-pattern.webp");
  if (fs.existsSync(patternPath)) {
    await composeDoors(patternPath, path.join(outDir, "gate-doors"));
  }

  const heroArt = path.join(outDir, "hero.webp");
  const closeArt = path.join(outDir, "closing.webp");
  const sealArt = path.join(outDir, "seal.webp");
  if (fs.existsSync(heroArt)) {
    await sharp(heroArt).resize({ width: 576 }).webp({ quality: 76 }).toFile(path.join(ROOT, "public/templates", id, "scenes", "hero-m-576w.webp"));
    await sharp(heroArt).resize({ width: 576 }).avif({ quality: 52 }).toFile(path.join(ROOT, "public/templates", id, "scenes", "hero-m-576w.avif"));
  }
  if (fs.existsSync(closeArt)) {
    await sharp(closeArt).resize({ width: 1024, withoutEnlargement: true }).webp({ quality: 76 }).toFile(path.join(ROOT, "public/templates", id, "scenes", "pavilion-1024w.webp"));
    await sharp(closeArt).resize({ width: 1024, withoutEnlargement: true }).avif({ quality: 52 }).toFile(path.join(ROOT, "public/templates", id, "scenes", "pavilion-1024w.avif"));
  }
  if (fs.existsSync(sealArt)) {
    await sharp(sealArt).resize({ width: 640 }).webp({ quality: 78 }).toFile(path.join(ROOT, "public/templates", id, "ui", "medallion-640w.webp"));
    await sharp(sealArt).resize({ width: 640 }).avif({ quality: 55 }).toFile(path.join(ROOT, "public/templates", id, "ui", "medallion-640w.avif"));
  }
  const gallerySrc = ["scene-haldi", "scene-mehendi", "scene-sangeet", "scene-pheras"];
  for (let g = 0; g < 4; g++) {
    const src = path.join(outDir, `${gallerySrc[g]}.webp`);
    if (!fs.existsSync(src)) continue;
    await sharp(src).resize(480).webp({ quality: 72 }).toFile(path.join(ROOT, "public/templates", id, "demo", `gallery-${g + 1}.webp`));
  }

  const prompts = `# Premium art prompts — ${id}

Style lock: ${style.lock}

Generate each asset in this world, then drop sources into this folder and re-run optimization if regenerating by hand.

${ASSETS.map((a) => `## ${a.name} (${a.w}x${a.h})\n${a.prompt}\n`).join("\n")}
`;
  fs.writeFileSync(path.join(ROOT, "public", "templates", id, "PROMPTS.md"), prompts);
  fs.writeFileSync(
    path.join(ROOT, "public", "templates", id, "manifest.json"),
    JSON.stringify(
      {
        id,
        premium: true,
        assets: {
          hero: `/templates/${id}/scenes/hero-m-576w`,
          pavilion: `/templates/${id}/scenes/pavilion-1024w`,
          medallion: `/templates/${id}/ui/medallion-640w`,
          art: `/templates/${id}/art`,
          galleryDemo: [1, 2, 3, 4].map((n) => `/templates/${id}/demo/gallery-${n}.webp`),
        },
        violations: [],
      },
      null,
      2,
    ),
  );
  console.log(`kit:premium [${id}] done`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
