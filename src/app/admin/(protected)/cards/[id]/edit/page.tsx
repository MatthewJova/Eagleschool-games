import { notFound } from "next/navigation";
import CardEditForm from "@/components/admin/CardEditForm";
import { listImageAssets } from "@/lib/asset-map";
import { getAdminCardById, getAdminCategories } from "@/lib/queries";

export const metadata = { title: "Edit Kartu" };
export const dynamic = "force-dynamic";

export default async function EditCardPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isInteger(id)) notFound();
  const [card, assets, categories] = await Promise.all([
    getAdminCardById(id),
    listImageAssets(),
    getAdminCategories(),
  ]);
  if (!card) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Edit Kartu</h1>
        <p className="mt-1 text-sm text-ink-faint">Kartu #{card.id}</p>
      </div>
      <div className="rounded-2xl border border-paper-line bg-white p-6 shadow-soft">
        <CardEditForm
          assets={assets}
          categories={categories.map((c) => ({
            id: c.id,
            name: c.name,
            accentColor: c.accentColor,
          }))}
          value={{
            id: card.id,
            categoryId: card.categoryId,
            frontImage: card.frontImage,
            sortOrder: card.sortOrder,
            isActive: card.isActive,
          }}
        />
      </div>
    </div>
  );
}
