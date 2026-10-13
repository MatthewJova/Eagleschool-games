import Link from "next/link";
import { getAdminStats } from "@/lib/queries";

export const metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const stats = await getAdminStats();
  const cards = [
    { label: "Kategori aktif", value: `${stats.activeCategories} / ${stats.categories}` },
    { label: "Kartu aktif", value: `${stats.activeCards} / ${stats.cards}` },
    { label: "Panduan terbit", value: String(stats.guides) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-ink-faint">
          Kelola konten permainan kartu percakapan.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-paper-line bg-white p-5 shadow-soft">
            <p className="text-sm text-ink-faint">{card.label}</p>
            <p className="mt-2 text-3xl font-bold tracking-tight">{card.value}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/admin/categories/new"
          className="rounded-2xl border border-paper-line bg-white p-5 text-sm font-semibold shadow-soft transition hover:border-brand"
        >
          + Tambah kategori
        </Link>
        <Link
          href="/admin/cards"
          className="rounded-2xl border border-paper-line bg-white p-5 text-sm font-semibold shadow-soft transition hover:border-brand"
        >
          + Upload kartu
        </Link>
        <Link
          href="/admin/game-guides/new"
          className="rounded-2xl border border-paper-line bg-white p-5 text-sm font-semibold shadow-soft transition hover:border-brand"
        >
          + Tambah panduan
        </Link>
      </div>
    </div>
  );
}
