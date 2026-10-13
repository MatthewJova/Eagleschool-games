import CardUploadForm from "@/components/admin/CardUploadForm";
import { getAdminCategories } from "@/lib/queries";

export const metadata = { title: "Upload Kartu" };
export const dynamic = "force-dynamic";

type Props = { searchParams: { category?: string } };

export default async function UploadCardsPage({ searchParams }: Props) {
  const categories = await getAdminCategories();
  const defaultCategoryId = searchParams.category ? Number(searchParams.category) : undefined;
  const defaultCategory =
    defaultCategoryId && categories.some((c) => c.id === defaultCategoryId)
      ? defaultCategoryId
      : undefined;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Upload Kartu</h1>
        <p className="mt-1 text-sm text-ink-faint">
          Satu gambar depan = satu kartu. Semua gambar masuk ke kategori yang dipilih, dengan
          urutan otomatis.
        </p>
      </div>
      <div className="rounded-2xl border border-paper-line bg-white p-6 shadow-soft">
        <CardUploadForm
          categories={categories.map((c) => ({ id: c.id, name: c.name }))}
          defaultCategoryId={defaultCategory}
        />
      </div>
    </div>
  );
}
