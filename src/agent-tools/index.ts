import { z } from "zod";
import { getCocktails, getCocktailBySlug } from "@/services/cocktail.service";
import { getUserInventoryIngredientIds } from "@/services/inventory.service";
import { calculateAbvFromRecipe } from "@/lib/calculate-abv";
import { getIngredientSubstitutions } from "@/services/ingredient.service";
import { getRecommendations } from "@/services/recommendation.service";

// ============================================================
// Agent 工具定义 - 后续接入大模型时使用
// ============================================================

// search_cocktails
export const SearchCocktailsInput = z.object({
  query: z.string().describe("搜索关键词"),
  baseSpirit: z.string().optional().describe("按基酒筛选"),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).optional().describe("难度"),
  tasteTag: z.string().optional().describe("口味标签"),
  limit: z.number().default(10).describe("返回条数"),
});

export type SearchCocktailsInput = z.infer<typeof SearchCocktailsInput>;

export async function searchCocktailsTool(input: SearchCocktailsInput) {
  const result = await getCocktails({
    search: input.query,
    baseSpirit: input.baseSpirit,
    difficulty: input.difficulty,
    tasteTag: input.tasteTag,
    pageSize: input.limit,
  });
  return result.cocktails.map((c) => ({
    id: c.id,
    slug: c.slug,
    nameZh: c.nameZh,
    nameEn: c.nameEn,
    difficulty: c.difficulty,
    estimatedAbv: c.estimatedAbv,
    glassType: c.glassType,
    tasteTags: c.tasteTags.map((t) => t.tasteTag.nameZh),
  }));
}

// get_cocktail_detail
export const GetCocktailDetailInput = z.object({
  slug: z.string().describe("配方 slug"),
});

export async function getCocktailDetailTool(input: { slug: string }) {
  const cocktail = await getCocktailBySlug(input.slug);
  if (!cocktail) return null;
  return {
    nameZh: cocktail.nameZh,
    nameEn: cocktail.nameEn,
    description: cocktail.description,
    instructions: cocktail.instructions,
    difficulty: cocktail.difficulty,
    estimatedAbv: cocktail.estimatedAbv,
    glassType: cocktail.glassType,
    ingredients: cocktail.ingredients
      .filter((i) => !i.isGarnish)
      .map((i) => ({
        name: i.ingredient.nameZh,
        amount: i.amount,
        unit: i.unit,
        isOptional: i.isOptional,
      })),
  };
}

// check_user_inventory
export const CheckUserInventoryInput = z.object({
  userId: z.string().describe("用户 ID"),
});

export async function checkUserInventoryTool(input: { userId: string }) {
  const ingredientIds = await getUserInventoryIngredientIds(input.userId);
  return { ingredientIds, count: ingredientIds.length };
}

// calculate_cocktail_abv
export const CalculateCocktailAbvInput = z.object({
  slug: z.string().describe("配方 slug"),
});

export async function calculateCocktailAbvTool(input: { slug: string }) {
  const cocktail = await getCocktailBySlug(input.slug);
  if (!cocktail) return null;
  const hasIce = true;
  const abv = calculateAbvFromRecipe(
    cocktail.ingredients.map((ci) => ({
      amount: ci.amount,
      unit: ci.unit,
      ingredient: {
        isAlcoholic: ci.ingredient.isAlcoholic,
        defaultAbv: ci.ingredient.defaultAbv,
      },
    })),
    cocktail.method,
    hasIce
  );
  return { estimatedAbv: abv, method: cocktail.method };
}

// find_ingredient_substitutions
export const FindIngredientSubstitutionsInput = z.object({
  ingredientId: z.string().describe("原料 ID"),
});

export async function findIngredientSubstitutionsTool(input: { ingredientId: string }) {
  const subs = await getIngredientSubstitutions(input.ingredientId);
  return subs.map((s) => ({
    substituteName: s.substituteIngredient.nameZh,
    ratio: s.ratio,
    score: s.score,
    note: s.note,
  }));
}

// recommend_cocktails
export const RecommendCocktailsInput = z.object({
  ingredientIds: z.array(z.string()).describe("用户已拥有的原料 ID 列表"),
  tasteTagSlugs: z.array(z.string()).default([]).describe("口味偏好"),
});

export async function recommendCocktailsTool(input: { ingredientIds: string[]; tasteTagSlugs: string[] }) {
  const results = await getRecommendations({
    ingredientIds: input.ingredientIds,
    tasteTagSlugs: input.tasteTagSlugs,
    maxMissingIngredients: 2,
    allowSubstitutions: true,
    toolSlugs: [],
  });
  return results.map((r) => ({
    nameZh: r.cocktailNameZh,
    slug: r.slug,
    score: r.score,
    matchType: r.matchType,
    reasons: r.reasons,
    missingCount: r.missingIngredients.length,
  }));
}
