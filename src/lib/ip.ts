import { headers } from "next/headers";

/** Baca daftar IP yang diizinkan dari env ALLOWED_ADMIN_IPS (dipisah koma). */
export function getAllowedAdminIps(): string[] {
  return (process.env.ALLOWED_ADMIN_IPS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Deteksi Host loopback: localhost, 127.0.0.1, ::1 (dengan atau tanpa port). */
export function isLoopbackHost(host?: string | null): boolean {
  if (!host) return false;
  let h = host.trim().toLowerCase();
  if (h.startsWith("[")) {
    // IPv6 dengan bracket, mis. [::1]:3000
    const end = h.indexOf("]");
    h = end !== -1 ? h.slice(1, end) : h.slice(1);
  } else {
    const colon = h.indexOf(":");
    if (colon !== -1) h = h.slice(0, colon);
  }
  return h === "localhost" || h === "127.0.0.1" || h === "::1" || h === "0:0:0:0:0:0:0:1";
}

/**
 * Deteksi IP loopback. Next.js mengisi x-forwarded-for dengan remoteAddress
 * socket saat header kosong, jadi akses localhost lokal terbaca sebagai
 * ::1 / 127.0.0.1 / ::ffff:127.0.0.1 — bukan string kosong.
 */
export function isLoopbackIp(ip?: string | null): boolean {
  if (!ip) return false;
  const v = ip.trim().toLowerCase();
  // IPv4-mapped IPv6, umum di Windows: ::ffff:127.0.0.1
  if (v.startsWith("::ffff:")) return v.slice(7).startsWith("127.");
  if (v === "::1" || v === "0:0:0:0:0:0:0:1") return true;
  return v.startsWith("127.");
}

/** Parse IPv4 ke integer (number), atau null jika bukan IPv4 valid. */
function ipv4ToInt(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let n = 0;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null;
    const v = Number(p);
    if (v > 255) return null;
    n = n * 256 + v;
  }
  return n;
}

/**
 * Cocokkan IP terhadap satu rule allowlist. Mendukung 3 format:
 * - Exact:      "103.115.31.135"  → harus persis sama
 * - Prefix:     "172.16.1."       → semua IP "172.16.1.*"
 * - CIDR:       "172.16.1.0/24"   → semua IP di jaringan tersebut
 */
export function matchesIpRule(ip: string, rule: string): boolean {
  const r = rule.trim();
  if (!r) return false;

  // Normalisasi IPv4-mapped IPv6 (mis. ::ffff:172.16.1.5) jadi IPv4 biasa.
  let v = ip.trim().toLowerCase();
  if (v.startsWith("::ffff:")) v = v.slice(7);

  if (r.endsWith("/")) return false;

  if (r.includes("/")) {
    const [net, bitsStr] = r.split("/");
    if (!/^\d{1,2}$/.test(bitsStr)) return false;
    const bits = Number(bitsStr);
    if (bits > 32) return false;
    const ipVal = ipv4ToInt(v);
    const netVal = ipv4ToInt(net);
    if (ipVal === null || netVal === null) return false;
    const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
    return ((ipVal & mask) >>> 0) === ((netVal & mask) >>> 0);
  }

  if (r.endsWith(".")) return v.startsWith(r);

  return v === r;
}

/**
 * Cek apakah IP/host diperbolehkan mengakses admin.
 * - Jika allowlist kosong → semua diizinkan (fitur nonaktif).
 * - Jika ada IP forwarding (x-forwarded-for / x-real-ip) → SELALU cocokkan
 *   ke allowlist, kecuali IP itu sendiri loopback (akses lokal langsung).
 *   Jangan percaya Host di sini: Host bisa dipalsukan client, sedangkan
 *   IP forwarding diisi oleh proxy/server tepercaya.
 * - Tanpa IP forwarding → hanya izinkan Host loopback.
 */
export function isIpAllowed(ip: string, host?: string | null): boolean {
  const allowed = getAllowedAdminIps();
  if (allowed.length === 0) return true;
  if (ip) return isLoopbackIp(ip) || allowed.some((rule) => matchesIpRule(ip, rule));
  return isLoopbackHost(host);
}

/** Ambil IP forwarding + Host asli dari header request. */
export async function getClientContext(): Promise<{ ip: string; host: string | null }> {
  const h = headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "";
  return { ip, host: h.get("host") };
}
