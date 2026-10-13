/**
 * Membuat ikon PNG PWA (latar oranye + kartu putih) tanpa dependensi eksternal.
 * Penggunaan: node scripts/generate-icons.mjs
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const OUT_DIR = path.join(process.cwd(), "public", "icons");

const BG = [194, 65, 12]; // #c2410c
const CARD = [255, 255, 255];
const STRIP = [249, 115, 22]; // #f97316

function crc32(buf) {
  let table = crc32.table;
  if (!table) {
    table = crc32.table = [];
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xff];
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function drawIcon(size, { padding }) {
  const rgba = Buffer.alloc(size * size * 4);
  const set = (x, y, [r, g, b], a = 255) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const i = (y * size + x) * 4;
    rgba[i] = r;
    rgba[i + 1] = g;
    rgba[i + 2] = b;
    rgba[i + 3] = a;
  };

  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) set(x, y, BG);

  const inner = size - padding * 2;
  const cardW = Math.round(inner * 0.62);
  const cardH = Math.round(cardW * (499 / 350));
  const cx = Math.round((size - cardW) / 2);
  const cy = Math.round((size - cardH) / 2);
  const radius = Math.max(6, Math.round(cardW * 0.08));

  const insideRounded = (x, y) => {
    const dx = x < cx + radius ? cx + radius - x : x > cx + cardW - radius ? x - (cx + cardW - radius) : 0;
    const dy = y < cy + radius ? cy + radius - y : y > cy + cardH - radius ? y - (cy + cardH - radius) : 0;
    if (dx === 0 || dy === 0) return true;
    return dx * dx + dy * dy <= radius * radius;
  };

  for (let y = cy; y < cy + cardH; y++) {
    for (let x = cx; x < cx + cardW; x++) {
      if (insideRounded(x, y)) set(x, y, CARD);
    }
  }

  const stripH = Math.max(4, Math.round(cardH * 0.12));
  const stripY = cy + cardH - Math.round(cardH * 0.22);
  for (let y = stripY; y < stripY + stripH; y++) {
    for (let x = cx + radius; x < cx + cardW - radius; x++) {
      if (insideRounded(x, y)) set(x, y, STRIP);
    }
  }

  return encodePng(size, size, rgba);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, "icon-192.png"), drawIcon(192, { padding: 26 }));
fs.writeFileSync(path.join(OUT_DIR, "icon-512.png"), drawIcon(512, { padding: 70 }));
fs.writeFileSync(path.join(OUT_DIR, "icon-512-maskable.png"), drawIcon(512, { padding: 130 }));
console.log("Ikon PWA dibuat di public/icons/");
