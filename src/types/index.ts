// ============================================================
// MixMate 核心类型定义
// ============================================================

// ---------- 枚举类型 ----------

export type UserRole = "USER" | "ADMIN";

export type IngredientCategory =
  | "BASE_SPIRIT"
  | "LIQUEUR"
  | "WINE"
  | "FORTIFIED_WINE"
  | "BEER"
  | "JUICE"
  | "SODA"
  | "SYRUP"
  | "FRUIT"
  | "HERB"
  | "SPICE"
  | "DAIRY"
  | "BITTERS"
  | "GARNISH"
  | "OTHER";

export type CocktailDifficulty = "EASY" | "MEDIUM" | "HARD";

export type CocktailMethod =
  | "SHAKE"
  | "STIR"
  | "BUILD"
  | "BLEND"
  | "MUDDLE"
  | "LAYER";

export type MatchType =
  | "FULL_MATCH"
  | "SUBSTITUTION_MATCH"
  | "MISSING_ONE"
  | "MISSING_TWO"
  | "NOT_RECOMMENDED";

// ---------- 推荐相关 ----------

export interface IngredientMatchItem {
  ingredientId: string;
  nameZh: string;
  nameEn: string;
  amount: number;
  unit: string;
  isOptional: boolean;
  isOwned: boolean;
}

export interface IngredientSubstitutionItem {
  originalIngredientId: string;
  originalNameZh: string;
  substituteIngredientId: string;
  substituteNameZh: string;
  ratio: number;
  score: number;
  isOwned: boolean;
}

export interface CocktailRecommendation {
  cocktailId: string;
  cocktailNameZh: string;
  cocktailNameEn: string;
  slug: string;
  imageUrl: string | null;
  score: number;
  matchType: MatchType;
  ownedIngredients: IngredientMatchItem[];
  missingIngredients: IngredientMatchItem[];
  substitutions: IngredientSubstitutionItem[];
  reasons: string[];
  difficulty: CocktailDifficulty;
  estimatedAbv: number;
  method: CocktailMethod;
}

// ---------- 推荐请求 ----------

export interface RecommendRequest {
  ingredientIds: string[];
  tasteTagSlugs: string[];
  preferredAbvMin?: number;
  preferredAbvMax?: number;
  difficulty?: CocktailDifficulty;
  maxMissingIngredients: number;
  allowSubstitutions: boolean;
  hasShaker: boolean;
  hasJigger: boolean;
  scenario?: string;
}

// ---------- 用户库存 ----------

export interface UserInventoryItem {
  id: string;
  ingredientId: string;
  ingredientNameZh: string;
  ingredientNameEn: string;
  ingredientCategory: IngredientCategory;
  quantity: number;
  unit: string;
  isFavorite: boolean;
}

// ---------- 原料分类中文映射 ----------

export const INGREDIENT_CATEGORY_MAP: Record<IngredientCategory, string> = {
  BASE_SPIRIT: "基酒",
  LIQUEUR: "利口酒",
  WINE: "葡萄酒",
  FORTIFIED_WINE: "加强酒",
  BEER: "啤酒",
  JUICE: "果汁",
  SODA: "碳酸饮料",
  SYRUP: "糖浆",
  FRUIT: "水果",
  HERB: "香草",
  SPICE: "香料",
  DAIRY: "乳制品",
  BITTERS: "苦精",
  GARNISH: "装饰",
  OTHER: "其他",
};

export const DIFFICULTY_MAP: Record<CocktailDifficulty, string> = {
  EASY: "简单",
  MEDIUM: "中等",
  HARD: "困难",
};

export const METHOD_MAP: Record<CocktailMethod, string> = {
  SHAKE: "摇和法",
  STIR: "搅拌法",
  BUILD: "直调法",
  BLEND: "搅拌机法",
  MUDDLE: "捣碎法",
  LAYER: "分层法",
};
