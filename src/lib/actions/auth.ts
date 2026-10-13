"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { clearRateLimit, rateLimit } from "@/lib/rate-limit";
import { clearSessionCookie, setSessionCookie } from "@/lib/session";
import { loginSchema, changePasswordSchema } from "@/lib/validations";
import { getClientContext, isIpAllowed } from "@/lib/ip";

export type FormState = {
  error?: string;
  success?: string;
  count?: number;
  categoryId?: number;
} | null;

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = {
    username: String(formData.get("username") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) return { error: "Username dan password wajib diisi." };

  const { ip, host } = await getClientContext();
  if (!isIpAllowed(ip, host)) return { error: "Akses ditolak dari IP ini." };

  const limit = rateLimit(`login:${ip}`);
  if (!limit.ok) {
    return { error: `Terlalu banyak percobaan. Coba lagi dalam ${limit.retryAfterSec} detik.` };
  }

  const admin = await prisma.admin.findUnique({
    where: { username: parsed.data.username },
  });

  // Pesan generik agar tidak membocorkan apakah username ada.
  const valid = admin
    ? await bcrypt.compare(parsed.data.password, admin.passwordHash)
    : false;

  if (!admin || !valid) {
    return { error: "Username atau password salah." };
  }

  clearRateLimit(`login:${ip}`);
  await setSessionCookie(admin.id);
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await requireAdmin();
  await clearSessionCookie();
  redirect("/admin/login");
}

export async function changePasswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const adminId = await requireAdmin();

  const raw = {
    currentPassword: String(formData.get("currentPassword") ?? ""),
    newPassword: String(formData.get("newPassword") ?? ""),
    confirmNewPassword: String(formData.get("confirmNewPassword") ?? ""),
  };
  const parsed = changePasswordSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Input tidak valid." };
  }

  const admin = await prisma.admin.findUnique({ where: { id: adminId } });
  if (!admin) return { error: "Akun tidak ditemukan." };

  const valid = await bcrypt.compare(parsed.data.currentPassword, admin.passwordHash);
  if (!valid) return { error: "Password lama salah." };

  if (parsed.data.newPassword === parsed.data.currentPassword) {
    return { error: "Password baru harus berbeda dari password lama." };
  }

  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
  await prisma.admin.update({ where: { id: adminId }, data: { passwordHash } });

  return { success: "Password berhasil diubah." };
}
