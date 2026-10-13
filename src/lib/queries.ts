import { cache } from "react";
import { prisma } from "@/lib/db";

export const getHomepageCategories = cache(async () => {
  return prisma.category.findMany({
    where: { isActive: true, showOnHomepage: true },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      coverImage: true,
      accentColor: true,
      _count: {
        select: { cards: { where: { isActive: true } } },
      },
    },
  });
});

export const getCategoryBySlug = cache(async (slug: string) => {
  return prisma.category.findFirst({
    where: { slug, isActive: true },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      coverImage: true,
      accentColor: true,
      cards: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          title: true,
          content: true,
          frontImage: true,
          backImage: true,
          sortOrder: true,
        },
      },
    },
  });
});

export const getGlobalGuide = cache(async () => {
  return prisma.gameGuide.findFirst({
    where: { categoryId: null, isPublished: true },
    orderBy: { sortOrder: "asc" },
    include: { steps: { orderBy: { sortOrder: "asc" } } },
  });
});

/* ---------- Admin ---------- */

export const getAdminCategories = cache(async () => {
  return prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      coverImage: true,
      accentColor: true,
      sortOrder: true,
      isActive: true,
      showOnHomepage: true,
      createdAt: true,
      _count: { select: { cards: { where: { isActive: true } } } },
    },
  });
});

export const getAdminCategoryById = cache(async (id: number) => {
  return prisma.category.findUnique({ where: { id } });
});

export const ADMIN_CARDS_PAGE_SIZE = 20;

export const getAdminCards = cache(async (page: number, categoryId?: number) => {
  const where = categoryId ? { categoryId } : {};
  const [total, items] = await Promise.all([
    prisma.card.count({ where }),
    prisma.card.findMany({
      where,
      orderBy: [{ categoryId: "asc" }, { sortOrder: "asc" }, { id: "asc" }],
      skip: (page - 1) * ADMIN_CARDS_PAGE_SIZE,
      take: ADMIN_CARDS_PAGE_SIZE,
      include: { category: { select: { id: true, name: true, accentColor: true } } },
    }),
  ]);
  return { total, items, totalPages: Math.max(1, Math.ceil(total / ADMIN_CARDS_PAGE_SIZE)) };
});

export const getAdminCardById = cache(async (id: number) => {
  return prisma.card.findUnique({ where: { id } });
});

export const getAdminGuides = cache(async () => {
  return prisma.gameGuide.findMany({
    orderBy: [{ isPublished: "desc" }, { sortOrder: "asc" }, { id: "asc" }],
    include: {
      category: { select: { name: true } },
      _count: { select: { steps: true } },
    },
  });
});

export const getAdminGuideById = cache(async (id: number) => {
  return prisma.gameGuide.findUnique({
    where: { id },
    include: { steps: { orderBy: { sortOrder: "asc" } } },
  });
});

export const getAdminStats = cache(async () => {
  const [categories, activeCategories, cards, activeCards, guides] = await Promise.all([
    prisma.category.count(),
    prisma.category.count({ where: { isActive: true } }),
    prisma.card.count(),
    prisma.card.count({ where: { isActive: true } }),
    prisma.gameGuide.count({ where: { isPublished: true } }),
  ]);
  return { categories, activeCategories, cards, activeCards, guides };
});
