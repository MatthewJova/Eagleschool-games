"use client";

import { useFormState } from "react-dom";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { saveCardAction, type FormState } from "@/lib/actions/cards";
import FormMessage from "@/components/admin/FormMessage";
import ImagePicker, { type ImageAsset } from "@/components/admin/ImagePicker";
import SubmitButton from "@/components/admin/SubmitButton";

export type CardFormValue = {
  id: number;
  categoryId: number;
  frontImage: string | null;
  sortOrder: number;
  isActive: boolean;
};

type CategoryOption = { id: number; name: string; accentColor: string };

const inputClass =
  "w-full rounded-xl border border-paper-line bg-paper px-3 py-2.5 text-sm outline-none transition focus:border-brand";

export default function CardEditForm({
  value,
  assets,
  categories,
}: {
  value: CardFormValue;
  assets: ImageAsset[];
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const [state, formAction] = useFormState<FormState, FormData>(saveCardAction, null);
  const [front, setFront] = useState(value.frontImage ?? "");

  useEffect(() => {
    if (state?.success) router.push(`/admin/cards?category=${value.categoryId}`);
  }, [state, value.categoryId, router]);

  const selectedCategory = categories.find((c) => c.id === value.categoryId);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="id" value={value.id} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-semibold">Kategori</label>
          <p className="rounded-xl border border-paper-line bg-paper-muted px-3 py-2.5 text-sm font-semibold text-ink-soft">
            {selectedCategory?.name ?? `Kategori #${value.categoryId}`}
          </p>
        </div>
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
            defaultValue={value.sortOrder}
            className={inputClass}
          />
        </div>
      </div>

      <ImagePicker
        label="Gambar depan kartu"
        inputName="frontImage"
        uploadName="frontUpload"
        assets={assets}
        value={front}
        onChange={setFront}
      />

      <label className="flex items-center gap-2 text-sm font-semibold">
        <input
          type="checkbox"
          name="isActive"
          value="true"
          defaultChecked={value.isActive}
        />
        Aktif (tampil di permainan)
      </label>

      <div className="rounded-2xl border border-paper-line bg-white p-4">
        <p className="mb-3 text-sm font-bold">Preview kartu</p>
        <div className="card-scene w-36">
          <div className="relative aspect-[350/499] w-full">
            <div className="card-inner is-flipped">
              <span className="card-face flex items-center justify-center bg-stone-900 p-2">
                <span
                  className="rounded-md px-2 py-1 text-[10px] font-black text-ink"
                  style={{ backgroundColor: selectedCategory?.accentColor ?? "#ea580c" }}
                >
                  {selectedCategory?.name}
                </span>
              </span>
              <span className="card-face card-face-flipped flex items-center justify-center bg-paper-muted p-2">
                {front ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={front} alt="" className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <span className="px-1 text-center text-[11px] font-black leading-tight text-ink-faint">
                    Pilih gambar depan
                  </span>
                )}
              </span>
            </div>
          </div>
        </div>
      </div>

      <FormMessage state={state} />

      <div className="flex flex-wrap gap-3">
        <SubmitButton disabled={!front}>Simpan perubahan</SubmitButton>
        <button
          type="button"
          onClick={() => router.push(`/admin/cards?category=${value.categoryId}`)}
          className="rounded-xl border border-paper-line bg-white px-4 py-2 text-sm font-semibold text-ink-soft transition hover:bg-paper-muted"
        >
          Batal
        </button>
      </div>
    </form>
  );
}
