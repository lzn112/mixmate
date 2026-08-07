import { z } from "zod";

// ---------- 原料 ----------

export const ingredientSchema = z.object({
  slug: z.string().min(1, "slug 不能为空"),
  nameZh: z.string().min(1, "中文名不能为空"),
  nameEn: z.string().min(1, "英文名不能为空"),
  description: z.string().optional(),
  category: z.enum([
    "BASE_SPIRIT", "LIQUEUR", "WINE", "FORTIFIED_WINE", "BEER",
    "JUICE", "SODA", "SYRUP", "FRUIT", "HERB", "SPICE",
    "DAIRY", "BITTERS", "GARNISH", "OTHER",
  ]),
  isAlcoholic: z.boolean(),
  defaultAbv: z.number().min(0).max(100).nullable().optional(),
  imageUrl: z.string().url().nullable().optional(),
  aliases: z.array(z.string()).optional(),
});

export const createIngredientSchema = ingredientSchema;
export const updateIngredientSchema = ingredientSchema.partial();

// ---------- 鸡尾酒 ----------

export const cocktailIngredientSchema = z.object({
  ingredientId: z.string(),
  amount: z.number().positive("用量必须大于 0"),
  unit: z.string().min(1),
  isOptional: z.boolean().default(false),
  isGarnish: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
  note: z.string().nullable().optional(),
});

export const cocktailTasteTagSchema = z.object({
  tasteTagId: z.string(),
  weight: z.number().int().min(0).max(100).default(50),
});

export const createCocktailSchema = z.object({
  slug: z.string().min(1),
  nameZh: z.string().min(1),
  nameEn: z.string().min(1),
  description: z.string().optional(),
  history: z.string().optional(),
  instructions: z.array(z.string()).min(1, "至少需要一个制作步骤"),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  method: z.enum(["SHAKE", "STIR", "BUILD", "BLEND", "MUDDLE", "LAYER"]),
  glassType: z.string().min(1),
  prepTimeMinutes: z.number().int().positive(),
  estimatedAbv: z.number().min(0).max(100).optional(),
  imageUrl: z.string().nullable().optional(),
  sourceName: z.string().nullable().optional(),
  sourceUrl: z.string().nullable().optional(),
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  ingredients: z.array(cocktailIngredientSchema).min(1),
  tasteTags: z.array(cocktailTasteTagSchema).default([]),
  tools: z.array(z.string()).default([]),
});

export const updateCocktailSchema = createCocktailSchema.partial();

// ---------- 推荐 ----------

export const recommendRequestSchema = z.object({
  ingredientIds: z.array(z.string()).min(0),
  tasteTagSlugs: z.array(z.string()).default([]),
  preferredAbvMin: z.number().min(0).max(100).optional(),
  preferredAbvMax: z.number().min(0).max(100).optional(),
  preferredAbv: z.enum(["LOW", "MEDIUM", "HIGH"]).nullable().optional(),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).optional(),
  maxMissingIngredients: z.number().int().min(0).max(5).default(2),
  allowSubstitutions: z.boolean().default(true),
  hasShaker: z.boolean().default(false),
  hasJigger: z.boolean().default(false),
  toolSlugs: z.array(z.string()).default([]),
  scenario: z.string().optional(),
});

export const recommendationRequestSchema = recommendRequestSchema;

// ---------- 用户库存 ----------

export const addInventorySchema = z.object({
  ingredientId: z.string().min(1),
  quantity: z.number().positive().default(1),
  unit: z.string().default("瓶"),
  isFavorite: z.boolean().default(false),
});

export const updateInventorySchema = z.object({
  quantity: z.number().min(0).optional(),
  unit: z.string().optional(),
  isFavorite: z.boolean().optional(),
});

// ---------- 收藏 ----------

export const addFavoriteSchema = z.object({
  cocktailId: z.string().min(1),
});

// ---------- 查询 ----------

export const cocktailQuerySchema = z.object({
  search: z.string().optional(),
  baseSpirit: z.string().optional(),
  tasteTag: z.string().optional(),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).optional(),
  method: z.enum(["SHAKE", "STIR", "BUILD", "BLEND", "MUDDLE", "LAYER"]).optional(),
  abvMin: z.coerce.number().min(0).max(100).optional(),
  abvMax: z.coerce.number().min(0).max(100).optional(),
  maxIngredients: z.coerce.number().int().positive().optional(),
  canMake: z.coerce.boolean().optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
  sortBy: z.enum(["nameZh", "estimatedAbv", "difficulty", "createdAt"]).default("nameZh"),
  sortOrder: z.enum(["asc", "desc"]).default("asc"),
});

// ---------- 口味标签 ----------

export const createTasteTagSchema = z.object({
  slug: z.string().min(1),
  nameZh: z.string().min(1),
  nameEn: z.string().min(1),
});

// ---------- 替代材料 ----------

export const createSubstitutionSchema = z.object({
  sourceIngredientId: z.string().min(1),
  substituteIngredientId: z.string().min(1),
  ratio: z.number().positive(),
  score: z.number().int().min(0).max(100),
  note: z.string().optional(),
});
