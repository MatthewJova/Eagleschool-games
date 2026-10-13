"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { isAllowedImagePath } from "@/lib/asset-map";
import { prisma } from "@/lib/db";
import { guideSchema } from "@/lib/validations";
import type { FormState } from "@/lib/actions/auth";

export type { FormState };

export async function saveGuideAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const stepCount = Number(formData.get("stepCount") ?? 0);
  const steps: { title: string; description: string; image: string; sortOrder: number }[] = [];
  for (let i = 0; i < stepCount; i++) {
    const title = String(formData.get(`steps[${i}].title`) ?? "").trim();
    if (!title) continue;
    const image = String(formData.get(`steps[${i}].image`) ?? "").trim();
    if (image && !isAllowedImagePath(image)) {
      return { error: "Path gambar langkah tidak diizinkan." };
    }
    steps.push({
      title,
      description: String(formData.get(`steps[${i}].description`) ?? "").trim(),
      image,
      sortOrder: Number(formData.get(`steps[${i}].sortOrder`) ?? i + 1) || i + 1,
    });
  }

  const categoryRaw = String(formData.get("categoryId") ?? "").trim();

  const parsed = guideSchema.safeParse({
    categoryId: categoryRaw ? Number(categoryRaw) : null,
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    sortOrder: formData.get("sortOrder") ?? "0",
    isPublished: formData.get("isPublished") === "true",
    steps,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Validasi gagal." };
  }

  const idRaw = String(formData.get("id") ?? "");
  const data = {
    categoryId: parsed.data.categoryId ?? null,
    title: parsed.data.title,
    description: parsed.data.description || null,
    sortOrder: parsed.data.sortOrder,
    isPublished: parsed.data.isPublished,
  };

  try {
    if (idRaw) {
      const id = Number(idRaw);
      if (!Number.isInteger(id)) return { error: "ID tidak valid." };
      await prisma.$transaction(async (tx) => {
        await tx.gameGuide.update({ where: { id }, data });
        await tx.gameGuideStep.deleteMany({ where: { gameGuideId: id } });
        if (parsed.data.steps.length > 0) {
          await tx.gameGuideStep.createMany({
            data: parsed.data.steps.map((step) => ({ ...step, gameGuideId: id })),
          });
        }
      });
    } else {
      await prisma.$transaction(async (tx) => {
        const guide = await tx.gameGuide.create({ data });
        if (parsed.data.steps.length > 0) {
          await tx.gameGuideStep.createMany({
            data: parsed.data.steps.map((step) => ({ ...step, gameGuideId: guide.id })),
          });
        }
      });
    }
  } catch {
    return { error: "Gagal menyimpan panduan. Pastikan kategori masih ada." };
  }

  revalidatePath("/");
  revalidatePath("/admin/game-guides");
  return { success: idRaw ? "Panduan diperbarui." : "Panduan ditambahkan." };
}

export async function toggleGuideAction(id: number): Promise<void> {
  await requireAdmin();
  const guide = await prisma.gameGuide.findUnique({ where: { id } });
  if (!guide) return;
  await prisma.gameGuide.update({
    where: { id },
    data: { isPublished: !guide.isPublished },
  });
  revalidatePath("/");
  revalidatePath("/admin/game-guides");
}

export async function deleteGuideAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const confirmed = formData.get("confirm") === "true";
  if (!Number.isInteger(id)) return { error: "ID tidak valid." };

  const guide = await prisma.gameGuide.findUnique({
    where: { id },
    include: { _count: { select: { steps: true } } },
  });
  if (!guide) return { error: "Panduan tidak ditemukan." };
  if (!confirmed) {
    return {
      error: `Panduan "${guide.title}" memiliki ${guide._count.steps} langkah. Semua langkahnya ikut terhapus permanen.`,
    };
  }

  await prisma.gameGuide.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/game-guides");
  return { success: "Panduan dihapus." };
}
