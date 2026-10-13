import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import readline from "node:readline/promises";

/**
 * CLI bootstrap untuk membuat/memperbarui akun admin.
 * Tidak menyediakan registrasi publik — hanya lewat perintah ini.
 *
 * Penggunaan:
 *   node scripts/create-admin.mjs
 *   node scripts/create-admin.mjs --username=admin --password=Rahasia123 --email=a@b.com
 */
const prisma = new PrismaClient();

function parseArgs(argv) {
  const out = {};
  for (const arg of argv) {
    const m = /^--([^=]+)=(.*)$/.exec(arg);
    if (m) out[m[1]] = m[2];
  }
  return out;
}

async function prompt(rl, label, { secret = false, optional = false } = {}) {
  const answer = secret
    ? await rl.question(label)
    : await rl.question(label);
  const value = answer.trim();
  if (!value && !optional) return prompt(rl, label, { secret, optional });
  return value;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  let username = args.username;
  let password = args.password;
  let email = args.email;

  if (!username || !password) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    username = username || (await prompt(rl, "Username: "));
    password = password || (await prompt(rl, "Password: ", { secret: true }));
    email = email || (await prompt(rl, "Email (opsional): ", { optional: true }));
    rl.close();
  }

  if (password.length < 8) {
    console.error("Password minimal 8 karakter.");
    process.exitCode = 1;
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await prisma.admin.upsert({
    where: { username },
    update: { passwordHash, email: email || null },
    create: { username, email: email || null, passwordHash },
  });
  console.log(`Admin "${admin.username}" tersimpan (id ${admin.id}).`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
