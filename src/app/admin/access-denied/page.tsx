import Link from "next/link";

export const metadata = { title: "Akses Ditolak" };

export default function AdminAccessDeniedPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-sm text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo-eagle.png"
          alt=""
          width={96}
          height={96}
          aria-hidden
          className="mx-auto block h-24 w-24 object-contain"
        />
        <p className="mt-6 text-sm font-semibold text-red-600">403</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">Akses Ditolak</h1>
        <p className="mt-2 text-sm text-ink-faint">
          IP kamu tidak terdaftar dalam daftar IP yang diizinkan mengakses panel admin.
          Hubungi administrator jika menurutmu ini keliru.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-xl border border-paper-line bg-white px-4 py-2 text-sm font-medium shadow-soft hover:bg-paper-muted"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </main>
  );
}
