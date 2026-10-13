import ChangePasswordForm from "@/components/admin/ChangePasswordForm";

export const metadata = { title: "Pengaturan Akun" };
export const dynamic = "force-dynamic";

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Pengaturan Akun</h1>
        <p className="mt-1 text-sm text-ink-faint">
          Ubah password admin. Kamu tetap login setelah password diganti.
        </p>
      </div>
      <div className="max-w-md rounded-2xl border border-paper-line bg-white p-6 shadow-soft">
        <ChangePasswordForm />
      </div>
    </div>
  );
}
