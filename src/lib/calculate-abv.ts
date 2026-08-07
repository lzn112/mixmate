/**
 * 鸡尾酒酒精度计算工具
 *
 * 基本计算方式:
 * 纯酒精体积 = 每种含酒精原料的体积 × 原料酒精度
 * 最终酒精度 = 纯酒精总体积 ÷ 饮品总体积
 *
 * 稀释估算:
 * - 摇和法: 增加 20% 稀释量
 * - 搅拌法: 增加 15% 稀释量
 * - 直调加冰: 增加 10% 稀释量
 * - 无冰: 不增加稀释
 */

export interface AbvIngredient {
  amount: number; // 用量 (ml)
  abv: number; // 酒精度 (0-100, 如 40 表示 40%)
  isAlcoholic: boolean;
}

export interface AbvCalculationInput {
  ingredients: AbvIngredient[];
  method: "SHAKE" | "STIR" | "BUILD" | "BLEND" | "MUDDLE" | "LAYER";
  hasIce: boolean;
}

export interface AbvCalculationResult {
  estimatedAbv: number;
  totalVolume: number;
  pureAlcoholVolume: number;
  dilutionPercent: number;
  dilutionVolume: number;
}

const DILUTION_RATES: Record<string, number> = {
  SHAKE: 0.2,
  STIR: 0.15,
  BUILD: 0.1,
  BLEND: 0.25,
  MUDDLE: 0.15,
  LAYER: 0,
};

export function calculateCocktailAbv(input: AbvCalculationInput): AbvCalculationResult {
  const { ingredients, method, hasIce } = input;

  // 计算总原料体积
  const totalIngredientVolume = ingredients.reduce(
    (sum, ing) => sum + ing.amount,
    0
  );

  // 计算纯酒精体积
  const pureAlcoholVolume = ingredients
    .filter((ing) => ing.isAlcoholic)
    .reduce((sum, ing) => sum + ing.amount * (ing.abv / 100), 0);

  // 计算稀释
  const dilutionRate = hasIce ? (DILUTION_RATES[method] ?? 0.1) : 0;
  const dilutionVolume = totalIngredientVolume * dilutionRate;
  const totalVolume = totalIngredientVolume + dilutionVolume;

  // 最终酒精度
  const estimatedAbv =
    totalVolume > 0 ? (pureAlcoholVolume / totalVolume) * 100 : 0;

  return {
    estimatedAbv: Math.round(estimatedAbv * 10) / 10,
    totalVolume: Math.round(totalVolume),
    pureAlcoholVolume: Math.round(pureAlcoholVolume * 100) / 100,
    dilutionPercent: dilutionRate * 100,
    dilutionVolume: Math.round(dilutionVolume),
  };
}

/**
 * 从配方原料和用量计算酒精度
 */
export function calculateAbvFromRecipe(
  ingredients: Array<{
    amount: number;
    unit: string;
    ingredient: {
      isAlcoholic: boolean;
      defaultAbv: number | null;
    };
  }>,
  method: string,
  hasIce: boolean
): number {
  // 只计算以 ml 为单位的原料, 其他单位估算
  const abvIngredients: AbvIngredient[] = ingredients
    .filter((ci) => ci.unit === "ml" || ci.unit === "毫升" || ci.unit === "oz")
    .map((ci) => {
      let amountInMl = ci.amount;
      if (ci.unit === "oz") {
        amountInMl = ci.amount * 30; // 1 oz ≈ 30 ml
      }
      return {
        amount: amountInMl,
        abv: ci.ingredient.defaultAbv ?? 0,
        isAlcoholic: ci.ingredient.isAlcoholic,
      };
    });

  if (abvIngredients.length === 0) return 0;

  const result = calculateCocktailAbv({
    ingredients: abvIngredients,
    method: method as AbvCalculationInput["method"],
    hasIce,
  });

  return result.estimatedAbv;
}
