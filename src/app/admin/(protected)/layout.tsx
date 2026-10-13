import { requireAdmin, getAdminUser } from "@/lib/auth";
import AdminShell from "@/components/admin/AdminShell";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const admin = await getAdminUser();

  return <AdminShell username={admin?.username ?? "Admin"}>{children}</AdminShell>;
}
