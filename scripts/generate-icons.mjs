/**
 * Membuat ikon PWA dari logo eagle (logo-eagle.png di root).
 * Output: public/icons/icon-192.png, icon-512.png, icon-512-maskable.png
 * Penggunaan: node scripts/generate-icons.mjs
 */
import { execSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import os from "node:os";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "logo-eagle.png");
const OUT_DIR = path.join(ROOT, "public", "icons");
const ORANGE = "#c2410c";
const TMP = os.tmpdir();

function run(args) {
  execSync(`npx --yes sharp-cli ${args}`, { stdio: "inherit" });
}

mkdirSync(OUT_DIR, { recursive: true });

run(`--input "${SRC}" --output "${path.join(OUT_DIR, "icon-192.png")}" resize 192 192 --fit inside`);
run(`--input "${SRC}" --output "${path.join(OUT_DIR, "icon-512.png")}" resize 512 512 --fit inside`);

const base = path.join(TMP, "icon-maskable-base.png");
const flat = path.join(TMP, "icon-maskable-flat.png");
run(`--input "${SRC}" --output "${base}" resize 320 320 --fit inside`);
run(`--input "${base}" --output "${flat}" flatten "${ORANGE}"`);
run(`--input "${flat}" --output "${path.join(OUT_DIR, "icon-512-maskable.png")}" extend 96 96 96 96 --background "${ORANGE}"`);

rmSync(base, { force: true });
rmSync(flat, { force: true });
console.log("Ikon PWA (logo eagle) dibuat di public/icons/");
