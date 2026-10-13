"use client";

import { useState } from "react";

export type ImageAsset = { path: string; name: string; dir: string };

type Props = {
  label: string;
  inputName: string;
  uploadName: string;
  assets: ImageAsset[];
  value: string;
  onChange: (path: string) => void;
};

/**
 * Pilih gambar dari aset yang tersedia (public/cards, public/uploads)
 * atau upload file baru. File baru dikirim sebagai File pada submit form.
 */
export default function ImagePicker({
  label,
  inputName,
  uploadName,
  assets,
  value,
  onChange,
}: Props) {
  const [open, setOpen] = useState(false);
  const [uploadNameState, setUploadNameState] = useState("");

  const grouped = assets.reduce<Record<string, ImageAsset[]>>((acc, asset) => {
    (acc[asset.dir] ??= []).push(asset);
    return acc;
  }, {});

  return (
    <div>
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <input type="hidden" name={inputName} value={value} />

      <div className="flex flex-wrap items-center gap-3">
        <div className="h-24 w-[67px] shrink-0 overflow-hidden rounded-lg border border-paper-line bg-paper-muted">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="Preview" className="h-full w-full object-cover" />
          ) : (
            <span className="grid h-full w-full place-items-center text-[10px] text-ink-faint">
              Kosong
            </span>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="rounded-xl border border-paper-line bg-white px-3 py-2 text-sm font-semibold text-ink-soft transition hover:bg-paper-muted"
          >
            {open ? "Tutup pilihan aset" : "Pilih dari aset tersedia"}
          </button>
          {value ? (
            <button
              type="button"
              onClick={() => onChange("")}
              className="rounded-xl px-1 text-left text-sm font-semibold text-red-600 hover:underline"
            >
              Hapus pilihan
            </button>
          ) : null}
        </div>
      </div>

      {open ? (
        <div className="mt-3 max-h-72 space-y-4 overflow-y-auto rounded-2xl border border-paper-line bg-white p-3">
          {Object.entries(grouped).map(([dir, items]) => (
            <div key={dir}>
              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-faint">{dir}</p>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {items.map((asset) => (
                  <button
                    key={asset.path}
                    type="button"
                    onClick={() => {
                      onChange(asset.path);
                      setOpen(false);
                    }}
                    title={asset.name}
                    className={`overflow-hidden rounded-lg border-2 transition ${
                      value === asset.path ? "border-brand" : "border-transparent hover:border-paper-line"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={asset.path}
                      alt={asset.name}
                      loading="lazy"
                      className="aspect-[350/499] w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <div className="mt-3">
        <label className="block text-sm font-semibold" htmlFor={uploadName}>
          atau upload gambar baru
        </label>
        <input
          id={uploadName}
          name={uploadName}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={(e) => setUploadNameState(e.target.files?.[0]?.name ?? "")}
          className="mt-1.5 block w-full text-sm text-ink-soft file:mr-3 file:rounded-xl file:border-0 file:bg-paper-muted file:px-4 file:py-2 file:text-sm file:font-semibold file:text-ink"
        />
        <p className="mt-1 text-xs text-ink-faint">
          PNG/JPEG/WebP/GIF, maksimal 2MB. {uploadNameState ? `Terpilih: ${uploadNameState}` : ""}
        </p>
      </div>
    </div>
  );
}
