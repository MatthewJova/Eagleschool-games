import Link from "next/link";

type Category = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  coverImage: string | null;
  accentColor: string;
  _count: { cards: number };
};

export default function CategoryTile({ category }: { category: Category }) {
  return (
    <Link
      href={`/category/${category.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-paper-line bg-white shadow-soft transition hover:-translate-y-0.5 hover:shadow-card"
    >
      <div className="relative aspect-[350/499] w-full overflow-hidden bg-paper-muted">
        {category.coverImage ? (
          // Aset lokal statis — <img> biasa agar tidak memicu optimizer untuk file webp kecil.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={category.coverImage}
            alt={`Cover kategori ${category.name}`}
            width={350}
            height={499}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center p-6"
            style={{ backgroundColor: category.accentColor }}
          >
            <span className="text-center text-2xl font-bold text-ink">{category.name}</span>
          </div>
        )}
        <span
          className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-ink shadow-soft"
          style={{ backgroundColor: category.accentColor }}
        >
          {category._count.cards} kartu
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-lg font-bold tracking-tight">{category.name}</h3>
        {category.description ? (
          <p className="text-sm leading-relaxed text-ink-faint">{category.description}</p>
        ) : null}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-brand">
          Buka kategori
          <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
            →
          </span>
        </span>
      </div>
    </Link>
  );
}
