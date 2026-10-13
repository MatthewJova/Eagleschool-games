"use client";

import { useFormState } from "react-dom";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { saveGuideAction, type FormState } from "@/lib/actions/guides";
import FormMessage from "@/components/admin/FormMessage";
import SubmitButton from "@/components/admin/SubmitButton";

export type GuideFormValue = {
  id?: number;
  categoryId: number | null;
  title: string;
  description: string | null;
  sortOrder: number;
  isPublished: boolean;
  steps: { title: string; description: string | null; image: string | null; sortOrder: number }[];
};

type CategoryOption = { id: number; name: string };

const inputClass =
  "w-full rounded-xl border border-paper-line bg-paper px-3 py-2.5 text-sm outline-none transition focus:border-brand";

export default function GuideForm({
  value,
  categories,
}: {
  value?: GuideFormValue;
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const [state, formAction] = useFormState<FormState, FormData>(saveGuideAction, null);
  const isEdit = Boolean(value?.id);

  const [steps, setSteps] = useState<
    { title: string; description: string; image: string; sortOrder: number }[]
  >(
    value?.steps.length
      ? value.steps.map((s, i) => ({
          title: s.title,
          description: s.description ?? "",
          image: s.image ?? "",
          sortOrder: s.sortOrder || i + 1,
        }))
      : [{ title: "", description: "", image: "", sortOrder: 1 }],
  );

  useEffect(() => {
    if (state?.success && !isEdit) router.push("/admin/game-guides");
  }, [state, isEdit, router]);

  const updateStep = (index: number, patch: Partial<(typeof steps)[number]>) => {
    setSteps((prev) => prev.map((step, i) => (i === index ? { ...step, ...patch } : step)));
  };

  return (
    <form action={formAction} className="space-y-5">
      {isEdit ? <input type="hidden" name="id" value={value!.id} /> : null}
      <input type="hidden" name="stepCount" value={steps.length} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="title" className="mb-1.5 block text-sm font-semibold">
            Judul
          </label>
          <input
            id="title"
            name="title"
            required
            maxLength={200}
            defaultValue={value?.title ?? ""}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="categoryId" className="mb-1.5 block text-sm font-semibold">
            Berlaku untuk
          </label>
          <select
            id="categoryId"
            name="categoryId"
            defaultValue={value?.categoryId ?? ""}
            className={inputClass}
          >
            <option value="">Semua kategori (panduan umum)</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="description" className="mb-1.5 block text-sm font-semibold">
          Deskripsi
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          maxLength={2000}
          defaultValue={value?.description ?? ""}
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
        <div>
          <label htmlFor="sortOrder" className="mb-1.5 block text-sm font-semibold">
            Urutan
          </label>
          <input
            id="sortOrder"
            name="sortOrder"
            type="number"
            min={0}
            max={9999}
            defaultValue={value?.sortOrder ?? 0}
            className={inputClass}
          />
        </div>
        <label className="flex items-center gap-2 pb-3 text-sm font-semibold">
          <input
            type="checkbox"
            name="isPublished"
            value="true"
            defaultChecked={value?.isPublished ?? true}
          />
          Dipublikasikan
        </label>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">Langkah-langkah</h2>
          <button
            type="button"
            onClick={() =>
              setSteps((prev) => [
                ...prev,
                { title: "", description: "", image: "", sortOrder: prev.length + 1 },
              ])
            }
            className="rounded-xl border border-paper-line bg-white px-3 py-2 text-sm font-semibold text-ink-soft transition hover:bg-paper-muted"
          >
            + Tambah langkah
          </button>
        </div>

        {steps.map((step, index) => (
          <div key={index} className="space-y-3 rounded-2xl border border-paper-line bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold">Langkah {index + 1}</p>
              {steps.length > 1 ? (
                <button
                  type="button"
                  onClick={() => setSteps((prev) => prev.filter((_, i) => i !== index))}
                  className="text-sm font-semibold text-red-600 hover:underline"
                >
                  Hapus
                </button>
              ) : null}
            </div>
            <input
              name={`steps[${index}].title`}
              required
              maxLength={200}
              placeholder="Judul langkah"
              value={step.title}
              onChange={(e) => updateStep(index, { title: e.target.value })}
              className={inputClass}
            />
            <textarea
              name={`steps[${index}].description`}
              rows={2}
              maxLength={2000}
              placeholder="Penjelasan langkah"
              value={step.description}
              onChange={(e) => updateStep(index, { description: e.target.value })}
              className={inputClass}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                name={`steps[${index}].image`}
                maxLength={500}
                placeholder="Path gambar opsional (mis. /uploads/...)"
                value={step.image}
                onChange={(e) => updateStep(index, { image: e.target.value })}
                className={inputClass}
              />
              <input
                name={`steps[${index}].sortOrder`}
                type="number"
                min={0}
                max={9999}
                value={step.sortOrder}
                onChange={(e) =>
                  updateStep(index, { sortOrder: Number(e.target.value) || index + 1 })
                }
                className={inputClass}
              />
            </div>
          </div>
        ))}
      </div>

      <FormMessage state={state} />

      <div className="flex gap-3">
        <SubmitButton>{isEdit ? "Simpan perubahan" : "Tambah panduan"}</SubmitButton>
        <button
          type="button"
          onClick={() => router.push("/admin/game-guides")}
          className="rounded-xl border border-paper-line bg-white px-4 py-2 text-sm font-semibold text-ink-soft transition hover:bg-paper-muted"
        >
          Batal
        </button>
      </div>
    </form>
  );
}
