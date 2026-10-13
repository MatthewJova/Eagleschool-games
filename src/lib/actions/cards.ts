"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { isAllowedImagePath, saveDataUrlImage } from "@/lib/asset-map";
import { prisma } from "@/lib/db";
import { cardSchema } from "@/lib/validations";
import type { FormState } from "@/lib/actions/auth";

export type { FormState };

const ALLOWED_MIME = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_FILE_BYTES = 2 * 1024 * 1024;
const MAX_FILES_PER_BATCH = 50;

type FileCheck =
  | { isError: true; message: string }
  | { isError: false; buffer: Buffer; mime: string; name: string };

async function checkImageFile(file: File): Promise<FileCheck> {
  if (!ALLOWED_MIME.includes(file.type)) {
    return {
      isError: true,
      message: `Format ${file.type || "unknown"} tidak didukung. Gunakan PNG, JPEG, WebP, atau GIF.`,
    };
  }
  if (file.size === 0) {
    return { isError: true, message: "Ada file kosong dalam pilihan." };
  }
  if (file.size > MAX_FILE_BYTES) {
    return { isError: true, message: `File "${file.name}" melebihi 2MB.` };
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  return { isError: false, buffer, mime: file.type, name: file.name };
}

/** Simpan buffer gambar valid ke public/uploads, kembalikan path publiknya. */
async function saveImageBuffer(buffer: Buffer, mime: string, originalName: string): Promise<string> {
  const dataUrl = `data:${mime};base64,${buffer.toString("base64")}`;
  return saveDataUrlImage(dataUrl, originalName);
}

/**
 * Insert massal: satu file gambar = satu kartu, semua masuk ke satu kategori.
 * Urutan kartu dilanjutkan otomatis dari urutan maksimum kategori tersebut.
 */
export async function uploadCardsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const categoryId = Number(formData.get("categoryId"));
  const isActive = formData.get("isActive") !== "false";
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return { error: "Kategori wajib dipilih." };
  }

  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) return { error: "Kategori tidak ditemukan." };

  const files = formData
    .getAll("frontUploads")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);

  if (files.length === 0) {
    return { error: "Pilih minimal satu gambar depan kartu." };
  }
  if (files.length > MAX_FILES_PER_BATCH) {
    return { error: `Maksimal ${MAX_FILES_PER_BATCH} gambar per batch.` };
  }

  // Validasi seluruh file dulu sebelum menyimpan apa pun.
  const checked: { buffer: Buffer; mime: string; name: string }[] = [];
  for (const file of files) {
    const result = await checkImageFile(file);
    if (result.isError) return { error: result.message };
    checked.push({ buffer: result.buffer, mime: result.mime, name: result.name });
  }

  const maxSort = await prisma.card.aggregate({
    where: { categoryId },
    _max: { sortOrder: true },
  });
  let nextSort = (maxSort._max.sortOrder ?? 0) + 1;

  const saved: { path: string; name: string }[] = [];
  try {
    for (const item of checked) {
      const path = await saveImageBuffer(item.buffer, item.mime, item.name);
      if (!isAllowedImagePath(path)) throw new Error("Path gambar tidak diizinkan.");
      const card = await prisma.card.create({
        data: {
          categoryId,
          frontImage: path,
          sortOrder: nextSort,
          isActive,
        },
      });
      saved.push({ path, name: item.name });
      nextSort += 1;
    }
  } catch (error) {
    return {
      error: `Gagal menyimpan kartu${saved.length ? ` ( ${saved.length} kartu tersimpan sebelum gagal)` : ""}.`,
    };
  }

  revalidatePath("/");
  revalidatePath("/admin/cards");
  return {
    success: `${saved.length} kartu berhasil ditambahkan ke kategori "${category.name}".`,
    count: saved.length,
    categoryId,
  };
}

/** Edit kartu: ganti gambar depan, urutan, dan status aktif. */
export async function saveCardAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return { error: "ID tidak valid." };

  const existing = await prisma.card.findUnique({ where: { id } });
  if (!existing) return { error: "Kartu tidak ditemukan." };

  let frontImage = String(formData.get("frontImage") ?? "").trim();
  const frontUpload = formData.get("frontUpload");
  if (frontUpload instanceof File && frontUpload.size > 0) {
    const check = await checkImageFile(frontUpload);
    if (check.isError) return { error: check.message };
    try {
      frontImage = await saveImageBuffer(check.buffer, check.mime, frontUpload.name);
    } catch (error) {
      return { error: (error as Error).message };
    }
  }
  if (!isAllowedImagePath(frontImage) || !frontImage) {
    return { error: "Gambar depan wajib dipilih." };
  }

  const parsed = cardSchema.safeParse({
    categoryId: existing.categoryId,
    frontImage,
    sortOrder: formData.get("sortOrder") ?? "0",
    isActive: formData.get("isActive") === "true",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Validasi gagal." };
  }

  try {
    await prisma.card.update({
      where: { id },
      data: {
        frontImage: parsed.data.frontImage,
        sortOrder: parsed.data.sortOrder,
        isActive: parsed.data.isActive,
      },
    });
  } catch {
    return { error: "Gagal menyimpan kartu." };
  }

  revalidatePath("/");
  revalidatePath("/admin/cards");
  return { success: "Kartu diperbarui." };
}

export async function toggleCardAction(id: number): Promise<void> {
  await requireAdmin();
  const card = await prisma.card.findUnique({ where: { id } });
  if (!card) return;
  await prisma.card.update({ where: { id }, data: { isActive: !card.isActive } });
  revalidatePath("/");
  revalidatePath("/admin/cards");
}

export async function deleteCardAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const confirmed = formData.get("confirm") === "true";
  if (!Number.isInteger(id)) return { error: "ID tidak valid." };

  const card = await prisma.card.findUnique({ where: { id } });
  if (!card) return { error: "Kartu tidak ditemukan." };
  if (!confirmed) {
    return { error: "Kartu akan dihapus permanen. Centang konfirmasi untuk melanjutkan." };
  }

  await prisma.card.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/cards");
  return { success: "Kartu dihapus." };
}
