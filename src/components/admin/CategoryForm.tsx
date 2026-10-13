"use client";

import { useFormState } from "react-dom";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { saveCategoryAction, type FormState } from "@/lib/actions/categories";
import FormMessage from "@/components/admin/FormMessage";
import ImagePicker, { type ImageAsset } from "@/components/admin/ImagePicker";
import SubmitButton from "@/components/admin/SubmitButton";

export type CategoryFormValue = {
  id?: number;
  name: string;
  slug: string;
  description: string | null;
  coverImage: string | null;
  accentColor: string;
  sortOrder: number;
  isActive: boolean;
  showOnHomepage: boolean;
};

const inputClass =
  "w-full rounded-xl border border-paper-line bg-paper px-3 py-2.5 text-sm outline-none transition focus:border-brand";

export default function CategoryForm({
  value,
  assets,
}: {
  value?: CategoryFormValue;
  assets: ImageAsset[];
}) {
  const router = useRouter();
  const [state, formAction] = useFormState<FormState, FormData>(saveCategoryAction, null);
  const [cover, setCover] = useState(value?.coverImage ?? "");
  const isEdit = Boolean(value?.id);

  useEffect(() => {
    if (state?.success && !isEdit) router.push("/admin/categories");
  }, [state, isEdit, router]);

  return (
    <form action={formAction} className="space-y-5">
      {isEdit ? <input type="hidden" name="id" value={value!.id} /> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-semibold">
            Nama
          </label>
          <input
            id="name"
            name="name"
            required
            maxLength={120}
            defaultValue={value?.name ?? ""}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="slug" className="mb-1.5 block text-sm font-semibold">
            Slug (URL)
          </label>
          <input
            id="slug"
            name="slug"
            required
            maxLength={140}
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            defaultValue={value?.slug ?? ""}
            placeholder="ice-breaking"
            className={inputClass}
          />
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

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="accentColor" className="mb-1.5 block text-sm font-semibold">
            Warna kategori
          </label>
          <div className="flex items-center gap-3">
            <input
              id="accentColor"
              name="accentColor"
              type="color"
              defaultValue={value?.accentColor ?? "#ea580c"}
              className="h-11 w-16 cursor-pointer rounded-xl border border-paper-line bg-white p-1"
            />
            <span className="text-sm text-ink-faint">Identitas warna kartu & badge.</span>
          </div>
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
            defaultValue={value?.sortOrder ?? 0}
            className={inputClass}
          />
        </div>
      </div>

      <ImagePicker
        label="Cover kategori"
        inputName="coverImage"
        uploadName="coverUpload"
        assets={assets}
        value={cover}
        onChange={setCover}
      />

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            name="isActive"
            value="true"
            defaultChecked={value?.isActive ?? true}
          />
          Aktif (bisa dimainkan)
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            name="showOnHomepage"
            value="true"
            defaultChecked={value?.showOnHomepage ?? true}
          />
          Tampil di homepage
        </label>
      </div>

      <FormMessage state={state} />

      <div className="flex gap-3">
        <SubmitButton>{isEdit ? "Simpan perubahan" : "Tambah kategori"}</SubmitButton>
        <button
          type="button"
          onClick={() => router.push("/admin/categories")}
          className="rounded-xl border border-paper-line bg-white px-4 py-2 text-sm font-semibold text-ink-soft transition hover:bg-paper-muted"
        >
          Batal
        </button>
      </div>
    </form>
  );
}
