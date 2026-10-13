import { notFound } from "next/navigation";
import GuideForm from "@/components/admin/GuideForm";
import { getAdminCategories, getAdminGuideById } from "@/lib/queries";

export const metadata = { title: "Edit Panduan" };
export const dynamic = "force-dynamic";

export default async function EditGuidePage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isInteger(id)) notFound();
  const [guide, categories] = await Promise.all([getAdminGuideById(id), getAdminCategories()]);
  if (!guide) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Edit Panduan</h1>
        <p className="mt-1 text-sm text-ink-faint">{guide.title}</p>
      </div>
      <div className="rounded-2xl border border-paper-line bg-white p-6 shadow-soft">
        <GuideForm
          categories={categories}
          value={{
            id: guide.id,
            categoryId: guide.categoryId,
            title: guide.title,
            description: guide.description,
            sortOrder: guide.sortOrder,
            isPublished: guide.isPublished,
            steps: guide.steps.map((step) => ({
              title: step.title,
              description: step.description,
              image: step.image,
              sortOrder: step.sortOrder,
            })),
          }}
        />
      </div>
    </div>
  );
}
