import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

const cocktailInclude = {
  ingredients: {
    include: { ingredient: true },
    orderBy: { sortOrder: "asc" as const },
  },
  tasteTags: { include: { tasteTag: true } },
  tools: { include: { tool: true } },
} satisfies Prisma.CocktailInclude;

export type CocktailWithRelations = Prisma.CocktailGetPayload<{
  include: typeof cocktailInclude;
}> & { instructions: string[] };

function parseCocktail(c: Prisma.CocktailGetPayload<{
  include: typeof cocktailInclude;
}>): CocktailWithRelations {
  return {
    ...c,
    instructions: typeof c.instructions === "string" ? JSON.parse(c.instructions) : c.instructions,
  };
}

function parseCocktails(arr: Array<Prisma.CocktailGetPayload<{
  include: typeof cocktailInclude;
}>>): CocktailWithRelations[] {
  return arr.map(parseCocktail);
}

export interface CocktailListParams {
  search?: string;
  baseSpirit?: string;
  tasteTag?: string;
  difficulty?: string;
  method?: string;
  abvMin?: number;
  abvMax?: number;
  maxIngredients?: number;
  canMake?: boolean;
  ingredientIds?: string[];
  isFeatured?: boolean;
  isPublished?: boolean;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export async function getCocktails(params: CocktailListParams) {
  const {
    search, baseSpirit, tasteTag, difficulty, method,
    abvMin, abvMax, isFeatured, isPublished,
    page = 1, pageSize = 12,
    sortBy = "nameZh", sortOrder = "asc",
  } = params;

  const where: Prisma.CocktailWhereInput = {};

  // isPublished: 默认只显示已发布, 但管理后台可传入 false
  if (isPublished !== undefined) {
    where.isPublished = isPublished;
  } else {
    where.isPublished = true;
  }

  // isFeatured: 首页精选筛选
  if (isFeatured !== undefined) {
    where.isFeatured = isFeatured;
  }

  if (search) {
    where.OR = [
      { nameZh: { contains: search } },
      { nameEn: { contains: search } },
      { description: { contains: search } },
      { ingredients: { some: { ingredient: { nameZh: { contains: search } } } } },
      { ingredients: { some: { ingredient: { nameEn: { contains: search } } } } },
    ];
  }

  if (difficulty) where.difficulty = difficulty;
  if (method) where.method = method;
  if (abvMin !== undefined || abvMax !== undefined) {
    where.estimatedAbv = {};
    if (abvMin !== undefined) where.estimatedAbv.gte = abvMin;
    if (abvMax !== undefined) where.estimatedAbv.lte = abvMax;
  }

  if (tasteTag) {
    where.tasteTags = { some: { tasteTag: { slug: tasteTag } } };
  }

  if (baseSpirit) {
    where.ingredients = {
      some: {
        ingredient: { slug: baseSpirit },
      },
    };
  }

  const orderBy: Prisma.CocktailOrderByWithRelationInput =
    sortBy === "estimatedAbv"
      ? { estimatedAbv: sortOrder }
      : sortBy === "difficulty"
        ? { difficulty: sortOrder }
        : sortBy === "createdAt"
          ? { createdAt: sortOrder }
          : { nameZh: sortOrder };

  const [cocktails, total] = await Promise.all([
    prisma.cocktail.findMany({
      where,
      include: cocktailInclude,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.cocktail.count({ where }),
  ]);

  return { cocktails: parseCocktails(cocktails), total, page, pageSize };
}

export async function getCocktailBySlug(slug: string) {
  const cocktail = await prisma.cocktail.findUnique({
    where: { slug },
    include: cocktailInclude,
  });
  return cocktail ? parseCocktail(cocktail) : null;
}

export async function getCocktailById(id: string) {
  const cocktail = await prisma.cocktail.findUnique({
    where: { id },
    include: cocktailInclude,
  });
  return cocktail ? parseCocktail(cocktail) : null;
}

export async function createCocktail(data: Prisma.CocktailCreateInput) {
  return prisma.cocktail.create({ data, include: cocktailInclude });
}

export async function updateCocktail(id: string, data: Prisma.CocktailUpdateInput) {
  return prisma.cocktail.update({ where: { id }, data, include: cocktailInclude });
}

export async function deleteCocktail(id: string) {
  return prisma.cocktail.delete({ where: { id } });
}

export async function getFeaturedCocktails(limit = 6) {
  return parseCocktails(await prisma.cocktail.findMany({
    where: { isFeatured: true, isPublished: true },
    include: cocktailInclude,
    take: limit,
    orderBy: { createdAt: "desc" },
  }));
}

export async function getCocktailsByDifficulty(difficulty: string, limit = 6) {
  return parseCocktails(await prisma.cocktail.findMany({
    where: { difficulty, isPublished: true },
    include: cocktailInclude,
    take: limit,
  }));
}

export async function getLowAbvCocktails(limit = 6) {
  return parseCocktails(await prisma.cocktail.findMany({
    where: { estimatedAbv: { lte: 10 }, isPublished: true },
    include: cocktailInclude,
    orderBy: { estimatedAbv: "asc" },
    take: limit,
  }));
}

export async function getSimilarCocktails(cocktailId: string, limit = 4) {
  const cocktail = await prisma.cocktail.findUnique({
    where: { id: cocktailId },
    include: { tasteTags: true },
  });
  if (!cocktail) return [];

  const tagIds = cocktail.tasteTags.map((t) => t.tasteTagId);
  return parseCocktails(await prisma.cocktail.findMany({
    where: {
      id: { not: cocktailId },
      isPublished: true,
      tasteTags: { some: { tasteTagId: { in: tagIds } } },
    },
    include: cocktailInclude,
    take: limit,
  }));
}
