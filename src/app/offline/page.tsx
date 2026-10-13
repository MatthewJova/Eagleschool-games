import Link from "next/link";

export const metadata = { title: "Offline" };

export default function OfflinePage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-paper px-6">
      <div className="w-full max-w-md rounded-2xl border border-paper-line bg-white p-10 text-center shadow-soft">
        <p className="text-4xl" aria-hidden>
          📡
        </p>
        <h1 className="mt-4 text-2xl font-bold tracking-tight">Kamu sedang offline</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          Halaman yang sudah pernah dikunjungi masih bisa dibuka dari cache. Kartu yang sudah
          tersimpan di cache tetap bisa dimainkan.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-soft"
        >
          Coba lagi
        </Link>
      </div>
    </main>
  );
}
