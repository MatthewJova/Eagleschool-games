import CategoryForm from "@/components/admin/CategoryForm";
import { listImageAssets } from "@/lib/asset-map";

export const metadata = { title: "Tambah Kategori" };
export const dynamic = "force-dynamic";

export default async function NewCategoryPage() {
  const assets = await listImageAssets();
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Tambah Kategori</h1>
        <p className="mt-1 text-sm text-ink-faint">Kategori baru akan tampil sesuai statusnya.</p>
      </div>
      <div className="rounded-2xl border border-paper-line bg-white p-6 shadow-soft">
        <CategoryForm assets={assets} />
      </div>
    </div>
  );
}
