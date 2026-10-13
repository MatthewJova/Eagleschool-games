"use client";

import { useFormState } from "react-dom";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { uploadCardsAction, type FormState } from "@/lib/actions/cards";
import FormMessage from "@/components/admin/FormMessage";
import SubmitButton from "@/components/admin/SubmitButton";

type CategoryOption = { id: number; name: string };

const inputClass =
  "w-full rounded-xl border border-paper-line bg-paper px-3 py-2.5 text-sm outline-none transition focus:border-brand";

export default function CardUploadForm({
  categories,
  defaultCategoryId,
}: {
  categories: CategoryOption[];
  defaultCategoryId?: number;
}) {
  const router = useRouter();
  const [state, formAction] = useFormState<FormState, FormData>(uploadCardsAction, null);
  const [files, setFiles] = useState<File[]>([]);
  const [categoryId, setCategoryId] = useState<string>(
    defaultCategoryId ? String(defaultCategoryId) : "",
  );
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const previews = files.map((file) => ({
    file,
    url: URL.createObjectURL(file),
  }));

  useEffect(() => {
    return () => {
      for (const p of previews) URL.revokeObjectURL(p.url);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [files]);

  useEffect(() => {
    if (state?.success && state.categoryId) {
      router.push(`/admin/cards?category=${state.categoryId}`);
      router.refresh();
    }
  }, [state, router]);

  function addFiles(list: FileList | null) {
    if (!list) return;
    const imageFiles = Array.from(list).filter((f) => f.type.startsWith("image/"));
    setFiles((prev) => {
      const seen = new Set(prev.map((f) => `${f.name}-${f.size}`));
      const fresh = imageFiles.filter((f) => !seen.has(`${f.name}-${f.size}`));
      return [...prev, ...fresh].slice(0, 50);
    });
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <form action={formAction} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="categoryId" className="mb-1.5 block text-sm font-semibold">
            Kategori tujuan
          </label>
          <select
            id="categoryId"
            name="categoryId"
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={inputClass}
          >
            <option value="" disabled>
              Pilih kategori...
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="isActive" className="mb-1.5 block text-sm font-semibold">
            Status kartu baru
          </label>
          <select id="isActive" name="isActive" defaultValue="true" className={inputClass}>
            <option value="true">Aktif (langsung tampil)</option>
            <option value="false">Nonaktif</option>
          </select>
        </div>
      </div>

      <div>
        <span className="mb-1.5 block text-sm font-semibold">Gambar depan kartu (wajib)</span>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            addFiles(e.dataTransfer.files);
          }}
          className={`rounded-2xl border-2 border-dashed p-6 text-center transition ${
            isDragging ? "border-brand bg-brand/5" : "border-paper-line bg-paper"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className="mx-auto h-10 w-10 text-ink-faint"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 16V4m0 0l-4 4m4-4l4 4M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
          </svg>
          <p className="mt-2 text-sm font-semibold">Tarik gambar ke sini, atau pilih file</p>
          <p className="mt-1 text-xs text-ink-faint">
            Satu gambar = satu kartu. Maksimal 50 gambar per batch, PNG/JPEG/WebP/GIF, maks 2MB
            per file.
          </p>
          <input
            ref={inputRef}
            id="frontUploads"
            name="frontUploads"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            multiple
            onChange={(e) => addFiles(e.target.files)}
            className="mt-3 block w-full text-sm text-ink-soft file:mr-3 file:rounded-xl file:border-0 file:bg-paper-muted file:px-4 file:py-2 file:text-sm file:font-semibold file:text-ink"
          />
        </div>
      </div>

      {previews.length > 0 ? (
        <div>
          <p className="mb-2 text-sm font-semibold">{previews.length} gambar terpilih</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-6">
            {previews.map((preview, index) => (
              <div
                key={`${preview.file.name}-${index}`}
                className="group relative overflow-hidden rounded-xl border border-paper-line bg-paper-muted"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview.url}
                  alt={preview.file.name}
                  className="aspect-[350/499] w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  aria-label={`Hapus ${preview.file.name}`}
                  className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-lg bg-ink/70 text-xs font-bold text-white transition hover:bg-ink"
                >
                  ✕
                </button>
                <span className="absolute bottom-0 left-0 right-0 truncate bg-ink/60 px-1.5 py-0.5 text-[10px] text-white">
                  {preview.file.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* File input ganda tidak mengirim field bila kosong; sertakan nama file via blob tidak perlu */}

      <FormMessage state={state} />

      <div className="flex flex-wrap gap-3">
        <SubmitButton disabled={files.length === 0 || !categoryId}>
          {files.length > 0
            ? `Upload ${files.length} kartu`
            : "Upload kartu"}
        </SubmitButton>
        <button
          type="button"
          onClick={() => router.push("/admin/cards")}
          className="rounded-xl border border-paper-line bg-white px-4 py-2 text-sm font-semibold text-ink-soft transition hover:bg-paper-muted"
        >
          Batal
        </button>
      </div>
    </form>
  );
}
