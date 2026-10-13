"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { isAllowedImagePath, saveDataUrlImage } from "@/lib/asset-map";
import { prisma } from "@/lib/db";
import { categorySchema } from "@/lib/validations";
import type { FormState } from "@/lib/actions/auth";

export type { FormState };

export async function saveCategoryAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();

  let coverImage = String(formData.get("coverImage") ?? "").trim();
  const coverUpload = formData.get("coverUpload");
  if (coverUpload instanceof File && coverUpload.size > 0) {
    const allowed = ["image/png", "image/jpeg", "image/webp", "image/gif"];
    if (!allowed.includes(coverUpload.type)) {
      return { error: "Format cover tidak didukung. Gunakan PNG, JPEG, WebP, atau GIF." };
    }
    if (coverUpload.size > 2 * 1024 * 1024) {
      return { error: "Ukuran cover maksimal 2MB." };
    }
    const buffer = Buffer.from(await coverUpload.arrayBuffer());
    coverImage = await saveDataUrlImage(
      `data:${coverUpload.type};base64,${buffer.toString("base64")}`,
      coverUpload.name,
    );
  }
  if (!isAllowedImagePath(coverImage)) {
    return { error: "Path cover tidak diizinkan." };
  }

  const idRaw = String(formData.get("id") ?? "");
  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") ?? "",
    coverImage,
    accentColor: formData.get("accentColor") ?? "#ea580c",
    sortOrder: formData.get("sortOrder") ?? "0",
    isActive: formData.get("isActive") === "true",
    showOnHomepage: formData.get("showOnHomepage") === "true",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Validasi gagal." };
  }

  const data: Prisma.CategoryUncheckedCreateInput = {
    name: parsed.data.name,
    slug: parsed.data.slug,
    description: parsed.data.description || null,
    coverImage: parsed.data.coverImage || null,
    accentColor: parsed.data.accentColor,
    sortOrder: parsed.data.sortOrder,
    isActive: parsed.data.isActive,
    showOnHomepage: parsed.data.showOnHomepage,
  };

  try {
    if (idRaw) {
      const id = Number(idRaw);
      if (!Number.isInteger(id)) return { error: "ID tidak valid." };
      await prisma.category.update({ where: { id }, data });
    } else {
      await prisma.category.create({ data });
    }
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { error: `Slug "${parsed.data.slug}" sudah dipakai kategori lain.` };
    }
    throw error;
  }

  revalidatePath("/");
  revalidatePath("/admin/categories");
  return { success: idRaw ? "Kategori diperbarui." : "Kategori ditambahkan." };
}

export async function toggleCategoryAction(id: number): Promise<void> {
  await requireAdmin();
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) return;
  await prisma.category.update({
    where: { id },
    data: { isActive: !category.isActive },
  });
  revalidatePath("/");
  revalidatePath("/admin/categories");
}

export async function deleteCategoryAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const confirmed = formData.get("confirm") === "true";
  if (!Number.isInteger(id)) return { error: "ID tidak valid." };

  const category = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { cards: true, guides: true } } },
  });
  if (!category) return { error: "Kategori tidak ditemukan." };

  if (!confirmed) {
    return {
      error: `Kategori "${category.name}" memiliki ${category._count.cards} kartu dan ${category._count.guides} panduan. Semua kartu dan panduan di dalamnya ikut terhapus permanen.`,
    };
  }

  await prisma.category.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/categories");
  return { success: `Kategori "${category.name}" dihapus.` };
}
