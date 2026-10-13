import { z } from "zod";

export const slugSchema = z
  .string()
  .trim()
  .min(1, "Slug wajib diisi")
  .max(140)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug hanya boleh huruf kecil, angka, dan tanda minus");

export const imageFieldSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) => v === "" || v.startsWith("/cards/") || v.startsWith("/uploads/") || v.startsWith("http"),
    "Path gambar tidak diizinkan",
  );

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Nama wajib diisi").max(120),
  slug: slugSchema,
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  coverImage: imageFieldSchema.optional().or(z.literal("")),
  accentColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Warna harus berformat hex, contoh #ea580c"),
  sortOrder: z.coerce.number().int().min(0).max(9999),
  isActive: z.boolean(),
  showOnHomepage: z.boolean(),
});

export const cardSchema = z.object({
  categoryId: z.coerce.number().int().positive("Kategori wajib dipilih"),
  frontImage: imageFieldSchema.refine((v) => v !== "", "Gambar depan wajib dipilih"),
  sortOrder: z.coerce.number().int().min(0).max(9999),
  isActive: z.boolean(),
});

export const guideStepSchema = z.object({
  title: z.string().trim().min(1, "Judul langkah wajib diisi").max(200),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  image: imageFieldSchema.optional().or(z.literal("")),
  sortOrder: z.coerce.number().int().min(0).max(9999),
});

export const guideSchema = z.object({
  categoryId: z.coerce.number().int().positive().nullable().optional(),
  title: z.string().trim().min(1, "Judul wajib diisi").max(200),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  sortOrder: z.coerce.number().int().min(0).max(9999),
  isPublished: z.boolean(),
  steps: z.array(guideStepSchema).max(30).default([]),
});

export const loginSchema = z.object({
  username: z.string().trim().min(1).max(80),
  password: z.string().min(1).max(200),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Password lama wajib diisi").max(200),
    newPassword: z.string().min(8, "Password baru minimal 8 karakter").max(200),
    confirmNewPassword: z.string().min(1, "Konfirmasi password wajib diisi").max(200),
  })
  .refine((d) => d.newPassword === d.confirmNewPassword, {
    message: "Konfirmasi password tidak cocok",
    path: ["confirmNewPassword"],
  });

export const uploadSchema = z.object({
  filename: z.string().trim().min(1).max(150),
  dataUrl: z.string().regex(/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/, "File harus berupa gambar PNG/JPEG/WebP/GIF"),
});

export type CategoryInput = z.infer<typeof categorySchema>;
export type CardInput = z.infer<typeof cardSchema>;
export type GuideInput = z.infer<typeof guideSchema>;
