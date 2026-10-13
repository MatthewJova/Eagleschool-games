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
  if (ip) return isLoopbackIp(ip) || allowed.includes(ip);
  return isLoopbackHost(host);
}

/** Ambil IP forwarding + Host asli dari header request. */
export async function getClientContext(): Promise<{ ip: string; host: string | null }> {
  const h = headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "";
  return { ip, host: h.get("host") };
}
