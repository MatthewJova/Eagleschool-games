"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export type GuideStepData = {
  id: number;
  title: string;
  description: string | null;
  sortOrder: number;
};

export type GuideData = {
  title: string;
  description: string | null;
  steps: GuideStepData[];
};

export default function GuideModalTrigger({
  guide,
  className = "",
  label = "Cara Bermain",
}: {
  guide: GuideData | null;
  className?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const openModal = useCallback(() => setOpen(true), []);
  const closeModal = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeModal();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !dialogRef.current.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialogRef.current.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, closeModal]);

  const hasSteps = Boolean(guide && guide.steps.length > 0);

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={
          className ||
          "rounded-lg px-2 py-2 text-ink-soft transition hover:bg-paper-muted hover:text-ink sm:px-3"
        }
      >
        {label}
      </button>

      {open
        ? createPortal(
            <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center">
              <button
                type="button"
                aria-label="Tutup panduan"
                onClick={closeModal}
                className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
              />
              <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="guide-modal-title"
                className="relative z-10 flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-h-[80dvh] sm:rounded-3xl"
              >
                <div className="flex items-start justify-between gap-4 border-b border-paper-line px-5 py-4 sm:px-6 sm:py-5">
                  <div className="min-w-0">
                    <h2
                      id="guide-modal-title"
                      className="text-xl font-bold tracking-tight sm:text-2xl"
                    >
                      {guide?.title ?? "Cara Bermain"}
                    </h2>
                    {guide?.description ? (
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-faint">
                        {guide.description}
                      </p>
                    ) : null}
                  </div>
                  <button
                    ref={closeRef}
                    type="button"
                    onClick={closeModal}
                    aria-label="Tutup"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-paper-line text-ink-soft transition hover:bg-paper-muted"
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                </div>

                <div className="overflow-y-auto px-5 py-5 sm:px-6 sm:py-6">
                  {!hasSteps ? (
                    <div className="rounded-2xl border border-dashed border-paper-line bg-paper p-8 text-center">
                      <p className="font-semibold">Panduan belum dipublikasikan.</p>
                      <p className="mt-2 text-sm text-ink-faint">
                        Admin dapat menambahkan panduan melalui dashboard.
                      </p>
                    </div>
                  ) : (
                    <ol className="grid gap-3">
                      {guide!.steps.map((step, index) => (
                        <li
                          key={step.id}
                          className="rounded-2xl border border-paper-line bg-paper p-4 shadow-soft sm:p-5"
                        >
                          <span className="inline-flex h-8 items-center rounded-full bg-brand px-3 text-xs font-bold text-white">
                            STEP {String(index + 1).padStart(2, "0")}
                          </span>
                          <h3 className="mt-3 font-bold">{step.title}</h3>
                          {step.description ? (
                            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                              {step.description}
                            </p>
                          ) : null}
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
