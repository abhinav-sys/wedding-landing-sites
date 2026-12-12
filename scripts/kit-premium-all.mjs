import { spawnSync } from "node:child_process";

const ids = [
  "rajasthani-palace",
  "anand-karaj",
  "kerala-temple",
  "mughal-marble",
  "lotus-pond",
  "minimal-floral",
  "peacock-garden",
];

for (const id of ids) {
  const res = spawnSync(process.execPath, ["scripts/kit-premium.mjs", id], { stdio: "inherit" });
  if (res.status !== 0) {
    console.error(`failed ${id}`);
    process.exit(res.status || 1);
  }
}
console.log("all premium kits done");
