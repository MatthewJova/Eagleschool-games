import { cpSync, existsSync, mkdirSync, rmSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const standalone = join(root, '.next', 'standalone');
const out = join(root, 'deploy');

if (!existsSync(join(standalone, 'server.js'))) {
  console.error('❌ .next/standalone/server.js tidak ditemukan. Jalankan "npm run build" dulu.');
  process.exit(1);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

console.log('1/6 Menyalin standalone build...');
cpSync(standalone, out, { recursive: true });

console.log('2/6 Menyalin static assets & public...');
cpSync(join(root, '.next', 'static'), join(out, '.next', 'static'), { recursive: true });
cpSync(join(root, 'public'), join(out, 'public'), { recursive: true });

console.log('3/6 Menyalin prisma schema + migrations...');
mkdirSync(join(out, 'prisma'), { recursive: true });
cpSync(join(root, 'prisma', 'schema.prisma'), join(out, 'prisma', 'schema.prisma'));
if (existsSync(join(root, 'prisma', 'migrations'))) {
  cpSync(join(root, 'prisma', 'migrations'), join(out, 'prisma', 'migrations'), { recursive: true });
}

console.log('4/6 Menyalin Prisma client + engine Linux...');
const prismaSrc = join(root, 'node_modules', '.prisma', 'client');
const prismaDst = join(out, 'node_modules', '.prisma', 'client');
mkdirSync(prismaDst, { recursive: true });
for (const f of readdirSync(prismaSrc)) {
  if (f.startsWith('query_engine-windows')) continue;
  if (f.includes('.tmp')) continue;
  cpSync(join(prismaSrc, f), join(prismaDst, f), { recursive: true });
}
cpSync(
  join(root, 'node_modules', '@prisma', 'client'),
  join(out, 'node_modules', '@prisma', 'client'),
  { recursive: true }
);
for (const f of readdirSync(prismaDst)) {
  if (f.startsWith('query_engine-windows') || f.includes('.tmp')) {
    rmSync(join(prismaDst, f), { force: true });
  }
}

console.log('5/6 Membersihkan file sensitif...');
rmSync(join(out, '.env'), { force: true });

writeFileSync(
  join(out, 'start.cjs'),
  `// Loader .env ringkas untuk shared hosting (Prisma butuh DATABASE_URL).
const fs = require('fs');
const path = require('path');
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\\r?\\n/)) {
    const m = line.match(/^\\s*([A-Za-z_][A-Za-z0-9_]*)\\s*=\\s*(.*)\\s*$/);
    if (!m) continue;
    let v = m[2];
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    if (process.env[m[1]] === undefined) process.env[m[1]] = v;
  }
}
require('./server.js');
`
);

function dirSize(p) {
  let total = 0;
  for (const e of readdirSync(p, { withFileTypes: true })) {
    const fp = join(p, e.name);
    total += e.isDirectory() ? dirSize(fp) : statSync(fp).size;
  }
  return total;
}

const mb = (dirSize(out) / 1024 / 1024).toFixed(1);
console.log(`\n✅ Paket deploy siap: ./deploy (${mb} MB)`);
console.log('   Upload isi folder ini ke server, lalu jalankan: node start.cjs');
