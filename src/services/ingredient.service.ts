import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export async function getAllIngredients(category?: string) {
  const where: Prisma.IngredientWhereInput = {};
  if (category) where.category = category;
  return prisma.ingredient.findMany({
    where,
    orderBy: [{ category: "asc" }, { nameZh: "asc" }],
  });
}

export async function getIngredientBySlug(slug: string) {
  return prisma.ingredient.findUnique({ where: { slug } });
}

export async function getIngredientById(id: string) {
  return prisma.ingredient.findUnique({ where: { id } });
}

export async function searchIngredients(query: string) {
  return prisma.ingredient.findMany({
    where: {
      OR: [
        { nameZh: { contains: query } },
        { nameEn: { contains: query } },
        { slug: { contains: query } },
      ],
    },
    take: 20,
  });
}

export async function createIngredient(data: Prisma.IngredientCreateInput) {
  return prisma.ingredient.create({ data });
}

export async function updateIngredient(id: string, data: Prisma.IngredientUpdateInput) {
  return prisma.ingredient.update({ where: { id }, data });
}

export async function deleteIngredient(id: string) {
  return prisma.ingredient.delete({ where: { id } });
}

export async function getIngredientsByCategory(category: string) {
  return prisma.ingredient.findMany({
    where: { category },
    orderBy: { nameZh: "asc" },
  });
}

export async function getIngredientSubstitutions(ingredientId: string) {
  return prisma.ingredientSubstitution.findMany({
    where: { sourceIngredientId: ingredientId },
    include: {
      substituteIngredient: true,
    },
    orderBy: { score: "desc" },
  });
}
