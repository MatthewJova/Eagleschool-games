import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import GameBoard from "@/components/GameBoard";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { getGlobalGuide, getCategoryBySlug } from "@/lib/queries";

export const revalidate = 30;

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategoryBySlug(params.slug);
  if (!category) return { title: "Kategori tidak ditemukan" };
  return {
    title: category.name,
    description: category.description ?? `Mainkan kartu percakapan kategori ${category.name}.`,
  };
}

export default async function CategoryPage({ params }: Props) {
  const [category, guide] = await Promise.all([
    getCategoryBySlug(params.slug),
    getGlobalGuide(),
  ]);
  if (!category) notFound();

  const guideData = guide
    ? {
        title: guide.title,
        description: guide.description,
        steps: guide.steps.map((s) => ({
          id: s.id,
          title: s.title,
          description: s.description,
          sortOrder: s.sortOrder,
        })),
      }
    : null;

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader guide={guideData} />
      <main className="flex-1">
        <section className="border-b border-paper-line">
          <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
            <Link
              href="/"
              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-ink-soft transition hover:text-ink"
            >
              <span aria-hidden>←</span> Semua kategori
            </Link>
            <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="relative w-32 shrink-0 overflow-hidden rounded-2xl border border-paper-line bg-paper-muted shadow-soft sm:w-40">
                {category.coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={category.coverImage}
                    alt={`Cover kategori ${category.name}`}
                    width={350}
                    height={499}
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className="flex aspect-[350/499] items-center justify-center"
                    style={{ backgroundColor: category.accentColor }}
                  >
                    <span className="text-lg font-bold">{category.name}</span>
                  </div>
                )}
              </div>
              <div>
                <span
                  className="inline-flex items-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide text-ink"
                  style={{ backgroundColor: category.accentColor }}
                >
                  {category.cards.length} kartu
                </span>
                <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                  {category.name}
                </h1>
                {category.description ? (
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
                    {category.description}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <GameBoard
            categoryName={category.name}
            accentColor={category.accentColor}
            coverImage={category.coverImage}
            cards={category.cards.map((card) => ({
              id: card.id,
              title: card.title,
              content: card.content,
              frontImage: card.frontImage,
              backImage: card.backImage,
              sortOrder: card.sortOrder,
            }))}
          />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
