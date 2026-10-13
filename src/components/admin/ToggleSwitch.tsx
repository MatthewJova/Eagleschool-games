"use client";

import { useState, useTransition } from "react";

type Props = {
  id: number;
  active: boolean;
  action: (id: number) => Promise<void>;
  labelActive?: string;
  labelInactive?: string;
};

export default function ToggleSwitch({
  id,
  active,
  action,
  labelActive = "Aktif",
  labelInactive = "Nonaktif",
}: Props) {
  const [isPending, startTransition] = useTransition();
  const [isActive, setIsActive] = useState(active);

  return (
    <button
      type="button"
      disabled={isPending}
      aria-pressed={isActive}
      onClick={() => {
        const next = !isActive;
        setIsActive(next);
        startTransition(async () => {
          await action(id);
        });
      }}
      className={`inline-flex min-h-9 items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold transition disabled:opacity-60 ${
        isActive ? "bg-emerald-100 text-emerald-800" : "bg-stone-200 text-stone-600"
      }`}
    >
      <span
        aria-hidden
        className={`h-2 w-2 rounded-full ${isActive ? "bg-emerald-500" : "bg-stone-400"}`}
      />
      {isPending ? "Menyimpan..." : isActive ? labelActive : labelInactive}
    </button>
  );
}
