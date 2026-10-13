import fs from "fs/promises";
import path from "path";

/**
 * Aset kartu yang tersalin dari folder sumber `card/<kategori>` ke public/.
 * Sumber asli TIDAK dipindah/dihapus — hanya disalin dengan ekstensi .webp
 * karena file asli sebenarnya berformat WebP.
 */
export const STATIC_CARD_ASSETS = {
  "ice-breaking": {
    cover: "/cards/ice-breaking/cover-icebreaking.webp",
    front: "/cards/ice-breaking/front-icebreaking.webp",
  },
  god: {
    cover: "/cards/god/cover-god.webp",
    front: "/cards/god/front-god.webp",
  },
  yourself: {
    cover: "/cards/yourself/cover-yourself.webp",
    front: "/cards/yourself/front-yourself.webp",
  },
  community: {
    cover: "/cards/community/cover-community.webp",
    front: "/cards/community/front-community.webp",
  },
  "action-plan": {
    cover: "/cards/action-plan/cover-actionplan.webp",
    front: "/cards/action-plan/front-actionplan.webp",
  },
} as const;

export const CATEGORY_SEEDS: {
  slug: keyof typeof STATIC_CARD_ASSETS;
  name: string;
  description: string;
  accentColor: string;
}[] = [
  {
    slug: "ice-breaking",
    name: "Ice Breaking",
    description:
      "Pecah keheningan dan ciptakan suasana yang menyenangkan lewat canda dan tawa.",
    accentColor: "#facc15",
  },
  {
    slug: "god",
    name: "God",
    description:
      "Saling mengenal lebih dalam lewat pertanyaan tentang iman, doa, dan pergumulan.",
    accentColor: "#38bdf8",
  },
  {
    slug: "yourself",
    name: "Yourself",
    description:
      "Ceritakan siapa dirimu, apa yang kamu suka, dan hal-hal yang sedang kamu kejar.",
    accentColor: "#f97316",
  },
  {
    slug: "community",
    name: "Community",
    description:
      "Jalin relasi yang lebih berarti dengan berbagi cerita tentang orang-orang di sekitarmu.",
    accentColor: "#4ade80",
  },
  {
    slug: "action-plan",
    name: "Action Plan",
    description:
      "Tutup sesi dengan komitmen kecil yang bisa kalian jalani di beberapa hari ke depan.",
    accentColor: "#ef233c",
  },
];

const PUBLIC_ROOT = path.join(process.cwd(), "public");
const ALLOWED_DIRS = [path.join(PUBLIC_ROOT, "cards"), path.join(PUBLIC_ROOT, "uploads")];

export type ImageAsset = { path: string; name: string; dir: string };

export async function listImageAssets(): Promise<ImageAsset[]> {
  const result: ImageAsset[] = [];
  for (const dir of ALLOWED_DIRS) {
    const rel = `/` + path.relative(PUBLIC_ROOT, dir).split(path.sep).join("/");
    let entries: string[];
    try {
      entries = await fs.readdir(dir);
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (!/\.(webp|png|jpe?g|gif)$/i.test(entry)) continue;
      const full = path.join(dir, entry);
      try {
        const stat = await fs.stat(full);
        if (!stat.isFile()) continue;
      } catch {
        continue;
      }
      result.push({ path: `${rel}/${entry}`, name: entry, dir: rel });
    }
  }
  return result.sort((a, b) => a.path.localeCompare(b.path));
}

/**
 * Validasi path gambar yang dipilih admin: hanya boleh berada di dalam
 * public/cards atau public/uploads (mencegah path traversal).
 */
export function isAllowedImagePath(value: string): boolean {
  if (!value) return true;
  if (/^https?:\/\//i.test(value)) return false;
  if (!value.startsWith("/")) return false;
  if (value.includes("..") || value.includes("\\")) return false;
  const normalized = path.posix.normalize(value);
  return ALLOWED_DIRS.some((dir) => {
    const rel = `/` + path.relative(PUBLIC_ROOT, dir).split(path.sep).join("/");
    return normalized.startsWith(rel + "/");
  });
}

export const UPLOAD_MAX_BYTES = 2 * 1024 * 1024; // 2MB

const MIME_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

/** Simpan data URL (base64) ke public/uploads, kembalikan path publiknya. */
export async function saveDataUrlImage(dataUrl: string, preferredName: string): Promise<string> {
  const match = /^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) throw new Error("Format gambar tidak didukung");
  const [, mime, base64] = match;
  const buffer = Buffer.from(base64, "base64");
  if (buffer.length === 0) throw new Error("File gambar kosong");
  if (buffer.length > UPLOAD_MAX_BYTES) throw new Error("Ukuran gambar maksimal 2MB");

  // Cek isi file berdasarkan signature, bukan hanya ekstensi.
  if (!hasValidImageSignature(buffer, mime)) {
    throw new Error("Isi file bukan gambar yang valid");
  }

  const ext = MIME_EXT[mime];
  const safeBase =
    path
      .basename(preferredName, path.extname(preferredName))
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .slice(0, 60) || "image";
  const filename = `${Date.now()}-${safeBase}.${ext}`;
  const dir = path.join(PUBLIC_ROOT, "uploads");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, filename), buffer);
  return `/uploads/${filename}`;
}

function hasValidImageSignature(buffer: Buffer, mime: string): boolean {
  if (mime === "image/png") {
    return (
      buffer.length > 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mime === "image/jpeg") {
    return buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mime === "image/webp") {
    return (
      buffer.length > 12 &&
      buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP"
    );
  }
  if (mime === "image/gif") {
    return (
      buffer.length > 6 &&
      buffer.toString("ascii", 0, 4) === "GIF8"
    );
  }
  return false;
}
