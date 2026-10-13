const appName = process.env.NEXT_PUBLIC_APP_NAME || "Eagle School Games";

export default function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-paper-line bg-paper-muted">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-ink-faint sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          <span className="font-semibold text-ink-soft">{appName}</span> — Conversation Starter
          Kit for your date.
        </p>
        <p>Kenali → Alami → Bagikan</p>
      </div>
    </footer>
  );
}
