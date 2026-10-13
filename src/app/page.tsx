import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import CategoryTile from "@/components/CategoryTile";
import GuideModalTrigger from "@/components/GuideModalTrigger";
import { getGlobalGuide, getHomepageCategories } from "@/lib/queries";

const appName = process.env.NEXT_PUBLIC_APP_NAME || "Eagle School Games";

export const revalidate = 30;

function toGuideData(
  guide: Awaited<ReturnType<typeof getGlobalGuide>>,
): { title: string; description: string | null; steps: { id: number; title: string; description: string | null; sortOrder: number }[] } | null {
  if (!guide) return null;
  return {
    title: guide.title,
    description: guide.description,
    steps: guide.steps.map((s) => ({
      id: s.id,
      title: s.title,
      description: s.description,
      sortOrder: s.sortOrder,
    })),
  };
}

export default async function HomePage() {
  const [categories, guide] = await Promise.all([getHomepageCategories(), getGlobalGuide()]);
  const guideData = toGuideData(guide);

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader guide={guideData} />
      <main className="flex-1">
        <section className="border-b border-paper-line bg-paper-muted">
          <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-paper-line bg-white px-3 py-1 text-xs font-semibold uppercase tracking-widest text-ink-faint">
              Conversation Starter Kit
            </p>
            <h1 className="text-balance max-w-2xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Percakapan yang bermakna, dimulai dari sebuah kartu.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
              {appName} mengajak komunitasmu saling mendengarkan cerita, berbagi pengalaman, dan
              semakin mengenal satu sama lain. Pilih kategori, kocok kartu, dan biarkan
              percakapan mengalir.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="#kategori"
                className="inline-flex min-h-11 items-center rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-soft"
              >
                Mulai Bermain
              </Link>
              <GuideModalTrigger
                guide={guideData}
                className="inline-flex min-h-11 items-center rounded-xl border border-paper-line bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-paper-muted"
              />
            </div>
          </div>
        </section>

        <section id="kategori" className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Pilih Kategori</h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-faint">
                Kenali → Alami → Bagikan. Setiap kategori membawa percakapan ke arah yang
                berbeda.
              </p>
            </div>
          </div>

          {categories.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-paper-line bg-white p-10 text-center">
              <p className="font-semibold">Belum ada kategori yang dipublikasikan.</p>
              <p className="mt-2 text-sm text-ink-faint">
                Admin dapat mengaktifkan kategori melalui dashboard.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-5">
              {categories.map((category) => (
                <CategoryTile key={category.id} category={category} />
              ))}
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
