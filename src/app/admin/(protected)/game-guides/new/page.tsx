import GuideForm from "@/components/admin/GuideForm";
import { getAdminCategories } from "@/lib/queries";

export const metadata = { title: "Tambah Panduan" };
export const dynamic = "force-dynamic";

export default async function NewGuidePage() {
  const categories = await getAdminCategories();
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Tambah Panduan</h1>
        <p className="mt-1 text-sm text-ink-faint">
          Pilih &quot;Semua kategori&quot; untuk panduan umum.
        </p>
      </div>
      <div className="rounded-2xl border border-paper-line bg-white p-6 shadow-soft">
        <GuideForm categories={categories} />
      </div>
    </div>
  );
}
