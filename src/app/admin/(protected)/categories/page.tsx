import Link from "next/link";
import { deleteCategoryAction, toggleCategoryAction } from "@/lib/actions/categories";
import ConfirmDelete from "@/components/admin/ConfirmDelete";
import ToggleSwitch from "@/components/admin/ToggleSwitch";
import { getAdminCategories } from "@/lib/queries";

export const metadata = { title: "Kategori" };
export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await getAdminCategories();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Kategori</h1>
          <p className="mt-1 text-sm text-ink-faint">{categories.length} kategori terdaftar.</p>
        </div>
        <Link
          href="/admin/categories/new"
          className="inline-flex min-h-10 items-center rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-soft"
        >
          + Tambah kategori
        </Link>
      </div>

      {categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-paper-line bg-white p-10 text-center">
          <p className="font-semibold">Belum ada kategori.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {categories.map((category) => (
            <li
              key={category.id}
              className="flex flex-col gap-4 rounded-2xl border border-paper-line bg-white p-4 shadow-soft sm:flex-row sm:items-center"
            >
              <div className="h-24 w-[67px] shrink-0 overflow-hidden rounded-lg border border-paper-line bg-paper-muted">
                {category.coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={category.coverImage}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className="h-full w-full"
                    style={{ backgroundColor: category.accentColor }}
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-bold">{category.name}</h2>
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-bold text-ink"
                    style={{ backgroundColor: category.accentColor }}
                  >
                    {category._count.cards} kartu
                  </span>
                  {category.showOnHomepage ? (
                    <span className="rounded-full bg-paper-muted px-2 py-0.5 text-[10px] font-bold text-ink-faint">
                      di homepage
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 truncate text-sm text-ink-faint">/{category.slug}</p>
                {category.description ? (
                  <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{category.description}</p>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                <ToggleSwitch id={category.id} active={category.isActive} action={toggleCategoryAction} />
                <Link
                  href={`/admin/categories/${category.id}/edit`}
                  className="rounded-xl border border-paper-line px-3 py-2 text-sm font-semibold text-ink-soft transition hover:bg-paper-muted"
                >
                  Edit
                </Link>
                <ConfirmDelete
                  id={category.id}
                  title={`Hapus kategori "${category.name}"?`}
                  action={deleteCategoryAction}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
