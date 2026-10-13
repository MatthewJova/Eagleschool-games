import { notFound } from "next/navigation";
import CategoryForm from "@/components/admin/CategoryForm";
import { listImageAssets } from "@/lib/asset-map";
import { getAdminCategoryById } from "@/lib/queries";

export const metadata = { title: "Edit Kategori" };
export const dynamic = "force-dynamic";

export default async function EditCategoryPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isInteger(id)) notFound();
  const [category, assets] = await Promise.all([getAdminCategoryById(id), listImageAssets()]);
  if (!category) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Edit Kategori</h1>
        <p className="mt-1 text-sm text-ink-faint">{category.name}</p>
      </div>
      <div className="rounded-2xl border border-paper-line bg-white p-6 shadow-soft">
        <CategoryForm
          assets={assets}
          value={{
            id: category.id,
            name: category.name,
            slug: category.slug,
            description: category.description,
            coverImage: category.coverImage,
            accentColor: category.accentColor,
            sortOrder: category.sortOrder,
            isActive: category.isActive,
            showOnHomepage: category.showOnHomepage,
          }}
        />
      </div>
    </div>
  );
}
