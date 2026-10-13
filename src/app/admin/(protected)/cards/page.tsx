import Link from "next/link";
import { deleteCardAction, toggleCardAction } from "@/lib/actions/cards";
import ConfirmDelete from "@/components/admin/ConfirmDelete";
import ToggleSwitch from "@/components/admin/ToggleSwitch";
import { ADMIN_CARDS_PAGE_SIZE, getAdminCards, getAdminCategories } from "@/lib/queries";

export const metadata = { title: "Kartu" };
export const dynamic = "force-dynamic";

type Props = { searchParams: { page?: string; category?: string } };

export default async function AdminCardsPage({ searchParams }: Props) {
  const page = Math.max(1, Number(searchParams.page) || 1);
  const categoryId = searchParams.category ? Number(searchParams.category) : undefined;
  const categories = await getAdminCategories();

  const selected = categoryId ? categories.find((c) => c.id === categoryId) : undefined;

  if (!selected) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Kartu</h1>
          <p className="mt-1 text-sm text-ink-faint">
            Pilih kategori untuk melihat, mengunggah, atau mengelola kartu.
          </p>
        </div>

        {categories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-paper-line bg-white p-10 text-center">
            <p className="font-semibold">Belum ada kategori.</p>
            <Link
              href="/admin/categories/new"
              className="mt-3 inline-flex min-h-10 items-center rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-soft"
            >
              + Tambah kategori
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/admin/cards?category=${category.id}`}
                className="group flex gap-4 rounded-2xl border border-paper-line bg-white p-4 shadow-soft transition hover:border-brand"
              >
                <div className="h-28 w-20 shrink-0 overflow-hidden rounded-xl border border-paper-line bg-paper-muted">
                  {category.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={category.coverImage}
                      alt=""
                      className="h-full w-full object-cover transition group-hover:scale-105"
                    />
                  ) : (
                    <div
                      className="h-full w-full"
                      style={{ backgroundColor: category.accentColor }}
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="font-bold">{category.name}</h2>
                  <p className="mt-1 text-sm text-ink-faint">
                    {category._count.cards} kartu
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand">
                    Kelola kartu <span aria-hidden>→</span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  const { items, total, totalPages } = await getAdminCards(page, selected.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/cards"
            className="inline-flex min-h-8 items-center gap-1 text-sm font-semibold text-ink-soft transition hover:text-ink"
          >
            <span aria-hidden>←</span> Semua kategori
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight">{selected.name}</h1>
          <p className="mt-1 text-sm text-ink-faint">
            {total} kartu · halaman {page} dari {totalPages}
          </p>
        </div>
        <Link
          href={`/admin/cards/upload?category=${selected.id}`}
          className="inline-flex min-h-10 items-center rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-soft"
        >
          + Upload kartu
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-paper-line bg-white p-10 text-center">
          <p className="font-semibold">Belum ada kartu di kategori ini.</p>
          <Link
            href={`/admin/cards/upload?category=${selected.id}`}
            className="mt-3 inline-flex min-h-10 items-center rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-soft"
          >
            + Upload gambar kartu
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {items.map((card) => (
            <div
              key={card.id}
              className="overflow-hidden rounded-2xl border border-paper-line bg-white shadow-soft"
            >
              <div className="relative aspect-[350/499] w-full overflow-hidden bg-paper-muted">
                {card.frontImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={card.frontImage} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center p-2 text-center text-xs font-bold leading-tight text-ink-soft">
                    Tanpa gambar
                  </div>
                )}
                {!card.isActive ? (
                  <span className="absolute left-2 top-2 rounded-lg bg-ink/75 px-2 py-0.5 text-[10px] font-bold text-white">
                    Nonaktif
                  </span>
                ) : null}
              </div>
              <div className="space-y-2 p-2.5">
                <p className="text-xs text-ink-faint">urutan {card.sortOrder}</p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <ToggleSwitch
                    id={card.id}
                    active={card.isActive}
                    action={toggleCardAction}
                  />
                  <Link
                    href={`/admin/cards/${card.id}/edit`}
                    className="rounded-lg border border-paper-line px-2.5 py-1.5 text-xs font-semibold text-ink-soft transition hover:bg-paper-muted"
                  >
                    Edit
                  </Link>
                  <ConfirmDelete
                    id={card.id}
                    title="Hapus kartu ini?"
                    action={deleteCardAction}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 ? (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={`/admin/cards?category=${selected.id}&page=${p}`}
              className={`grid h-9 w-9 place-items-center rounded-xl text-sm font-semibold ${
                p === page
                  ? "bg-brand text-white"
                  : "border border-paper-line bg-white text-ink-soft"
              }`}
            >
              {p}
            </Link>
          ))}
        </div>
      ) : null}
      <p className="sr-only">{ADMIN_CARDS_PAGE_SIZE} kartu per halaman</p>
    </div>
  );
}
