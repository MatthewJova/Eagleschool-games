"use client";

import { useState, useTransition } from "react";
import type { FormState } from "@/lib/actions/auth";

type Props = {
  id: number;
  title: string;
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  confirmLabel?: string;
};

export default function ConfirmDelete({
  id,
  title,
  action,
  confirmLabel = "Hapus permanen",
}: Props) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<FormState>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex justify-end">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="rounded-xl border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
      >
        Hapus
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-card">
            <h2 className="text-lg font-bold">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Tindakan ini permanen dan tidak bisa dibatalkan.
            </p>
            <form
              action={(formData: FormData) => {
                startTransition(async () => {
                  const result = await action(null, formData);
                  setState(result);
                  if (result?.success) setOpen(false);
                });
              }}
              className="mt-4 space-y-3"
            >
              <input type="hidden" name="id" value={id} />
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" name="confirm" value="true" className="mt-0.5" required />
                <span>Saya mengerti konsekuensi penghapusan ini.</span>
              </label>
              {state?.error ? (
                <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {state.error}
                </p>
              ) : null}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-xl border border-paper-line px-4 py-2 text-sm font-semibold text-ink-soft"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                >
                  {isPending ? "Menghapus..." : confirmLabel}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
