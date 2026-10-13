import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSessionAdminId } from "@/lib/session";
import { getClientContext, isIpAllowed } from "@/lib/ip";

export async function getAdminUser() {
  const adminId = await getSessionAdminId();
  if (!adminId) return null;
  const admin = await prisma.admin.findUnique({
    where: { id: adminId },
    select: { id: true, username: true, email: true },
  });
  return admin;
}

/** Dipanggil di setiap server action & halaman admin. Aksi redirect jika bukan admin. */
export async function requireAdmin(): Promise<number> {
  // Lapisan kedua: middleware sudah menyaring IP, ini cadangan.
  const { ip, host } = await getClientContext();
  if (!isIpAllowed(ip, host)) redirect("/admin/access-denied");
  const admin = await getAdminUser();
  if (!admin) redirect("/admin/login");
  return admin.id;
}
