import Link from "next/link";
import GuideModalTrigger, { type GuideData } from "@/components/GuideModalTrigger";

const appName = process.env.NEXT_PUBLIC_APP_NAME || "Eagle School Games";

export default function SiteHeader({ guide }: { guide?: GuideData | null }) {
  return (
    <header className="sticky top-0 z-40 border-b border-paper-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:h-16 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg font-semibold tracking-tight text-ink"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-eagle.png"
            alt=""
            width={48}
            height={48}
            aria-hidden
            className="h-12 w-12 shrink-0 object-contain"
          />
          <span className="text-sm sm:text-base">{appName}</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm sm:gap-2">
          <Link
            href="/#kategori"
            className="rounded-lg px-2 py-2 text-ink-soft transition hover:bg-paper-muted hover:text-ink sm:px-3"
          >
            Kategori
          </Link>
          <GuideModalTrigger guide={guide ?? null} />
        </nav>
      </div>
    </header>
  );
}
