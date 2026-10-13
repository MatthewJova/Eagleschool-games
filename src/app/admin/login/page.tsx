import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { getAdminUser } from "@/lib/auth";

export const metadata = { title: "Login Admin" };

export default async function AdminLoginPage() {
  const admin = await getAdminUser();
  if (admin) redirect("/admin");
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-eagle.png"
            alt=""
            width={96}
            height={96}
            aria-hidden
            className="mx-auto block h-24 w-24 object-contain"
          />
          <h1 className="mt-4 text-2xl font-bold tracking-tight">Login Admin</h1>
          <p className="mt-2 text-sm text-ink-faint">
            Dashboard untuk mengelola kategori, kartu, dan panduan.
          </p>
        </div>
        <div className="rounded-2xl border border-paper-line bg-white p-6 shadow-soft">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
