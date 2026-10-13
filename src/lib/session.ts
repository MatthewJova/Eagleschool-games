import crypto from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "cc_admin_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 hari

function getSecret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) {
    throw new Error("SESSION_SECRET belum diatur dengan benar di .env");
  }
  return s;
}

function sign(payload: string): string {
  return crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

export function createSessionToken(adminId: number): string {
  const expiresAt = Date.now() + SESSION_MAX_AGE * 1000;
  const payload = `${adminId}.${expiresAt}`;
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | null | undefined): number | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [idRaw, expiresRaw, signature] = parts;
  const payload = `${idRaw}.${expiresRaw}`;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const expiresAt = Number(expiresRaw);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return null;
  const adminId = Number(idRaw);
  if (!Number.isInteger(adminId) || adminId <= 0) return null;
  return adminId;
}

export async function getSessionAdminId(): Promise<number | null> {
  return verifySessionToken(cookies().get(SESSION_COOKIE)?.value);
}

export async function setSessionCookie(adminId: number): Promise<void> {
  cookies().set(SESSION_COOKIE, createSessionToken(adminId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function clearSessionCookie(): Promise<void> {
  cookies().delete(SESSION_COOKIE);
}
