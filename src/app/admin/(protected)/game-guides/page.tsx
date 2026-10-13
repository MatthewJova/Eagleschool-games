import Link from "next/link";
import { deleteGuideAction, toggleGuideAction } from "@/lib/actions/guides";
import ConfirmDelete from "@/components/admin/ConfirmDelete";
import ToggleSwitch from "@/components/admin/ToggleSwitch";
import { getAdminGuides } from "@/lib/queries";

export const metadata = { title: "Cara Bermain" };
export const dynamic = "force-dynamic";

export default async function AdminGuidesPage() {
  const guides = await getAdminGuides();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Cara Bermain</h1>
          <p className="mt-1 text-sm text-ink-faint">
            Panduan global berlaku sebagai default; panduan kategori menggantikan jika aktif.
          </p>
        </div>
        <Link
          href="/admin/game-guides/new"
          className="inline-flex min-h-10 items-center rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-soft"
        >
          + Tambah panduan
        </Link>
      </div>

      {guides.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-paper-line bg-white p-10 text-center">
          <p className="font-semibold">Belum ada panduan.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {guides.map((guide) => (
            <li
              key={guide.id}
              className="flex flex-col gap-4 rounded-2xl border border-paper-line bg-white p-4 shadow-soft sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-bold">{guide.title}</h2>
                  <span className="rounded-full bg-paper-muted px-2 py-0.5 text-[10px] font-bold text-ink-faint">
                    {guide.categoryId ? `Kategori: ${guide.category?.name}` : "Umum"}
                  </span>
                  <span className="rounded-full bg-paper-muted px-2 py-0.5 text-[10px] font-bold text-ink-faint">
                    {guide._count.steps} langkah
                  </span>
                </div>
                {guide.description ? (
                  <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{guide.description}</p>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                <ToggleSwitch
                  id={guide.id}
                  active={guide.isPublished}
                  action={toggleGuideAction}
                  labelActive="Terbit"
                  labelInactive="Draft"
                />
                <Link
                  href={`/admin/game-guides/${guide.id}/edit`}
                  className="rounded-xl border border-paper-line px-3 py-2 text-sm font-semibold text-ink-soft transition hover:bg-paper-muted"
                >
                  Edit
                </Link>
                <ConfirmDelete
                  id={guide.id}
                  title={`Hapus panduan "${guide.title}"?`}
                  action={deleteGuideAction}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
