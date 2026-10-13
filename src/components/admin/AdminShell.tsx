"use client";

import { useState } from "react";
import AdminSidebarNav from "@/components/admin/AdminSidebarNav";

export default function AdminShell({
  username,
  children,
}: {
  username: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-paper">
      <AdminSidebarNav username={username} open={open} onClose={() => setOpen(false)} />

      {/* Topbar mobile */}
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-paper-line bg-white px-4 py-3 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Buka menu"
          className="grid h-10 w-10 place-items-center rounded-xl border border-paper-line text-ink-soft transition hover:bg-paper-muted"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        <span className="font-bold tracking-tight">Admin</span>
      </header>

      <div className="lg:pl-72">
        <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
