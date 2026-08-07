import prisma from "@/lib/prisma";

// 工具替代规则 (家庭器具替代)
interface ToolAlternative {
  toolNameZh: string;
  alternative: string;
  score: number; // 替代后的工具得分百分比
}

const TOOL_ALTERNATIVES: Record<string, ToolAlternative> = {
  shaker: { toolNameZh: "摇壶", alternative: "密封水杯或带盖玻璃瓶", score: 70 },
  jigger: { toolNameZh: "量酒器", alternative: "量杯或标准汤匙(15ml)", score: 60 },
  "bar-spoon": { toolNameZh: "吧勺", alternative: "长柄勺或筷子", score: 65 },
  strainer: { toolNameZh: "滤冰器", alternative: "细筛网或茶漏", score: 70 },
  muddler: { toolNameZh: "捣棒", alternative: "木勺柄或擀面杖", score: 60 },
  blender: { toolNameZh: "搅拌机", alternative: "无法轻易替代", score: 10 },
};

// 场景规则
const SCENARIO_RULES: Record<string, {
  preferredTastes: string[];
  preferredAbv: "LOW" | "LOW_TO_MEDIUM" | "ANY";
  maxDifficulty: string;
  label: string;
}> = {
  party: {
    label: "派对",
    preferredTastes: ["fruity", "sweet", "refreshing"],
    preferredAbv: "ANY",
    maxDifficulty: "MEDIUM",
  },
  date: {
    label: "约会",
    preferredTastes: ["fruity", "herbal", "creamy"],
    preferredAbv: "LOW_TO_MEDIUM",
    maxDifficulty: "MEDIUM",
  },
  beginner: {
    label: "新手入门",
    preferredTastes: ["easy-drinking", "sweet", "fruity"],
    preferredAbv: "LOW",
    maxDifficulty: "EASY",
  },
  relaxed: {
    label: "放松",
    preferredTastes: ["refreshing", "herbal", "easy-drinking"],
    preferredAbv: "LOW_TO_MEDIUM",
    maxDifficulty: "EASY",
  },
  dinner: {
    label: "晚餐",
    preferredTastes: ["rich", "herbal", "bitter"],
    preferredAbv: "ANY",
    maxDifficulty: "MEDIUM",
  },
};

interface RecommendationInput {
  ingredientIds: string[];
  tasteTagSlugs?: string[];
  maxMissingIngredients?: number;
  allowSubstitutions?: boolean;
  scenario?: string;
  // 用户拥有的工具 slug 列表
  toolSlugs?: string[];
  // 用于收藏偏好
  userId?: string;
  // ABV 偏好
  preferredAbv?: "LOW" | "MEDIUM" | "HIGH" | null;
}

interface RecommendationResult {
  cocktailId: string;
  cocktailNameZh: string;
  cocktailNameEn: string;
  slug: string;
  imageUrl: string | null;
  score: number;
  matchType: "FULL_MATCH" | "SUBSTITUTION_MATCH" | "MISSING_ONE" | "MISSING_TWO" | "NOT_RECOMMENDED";
  ownedIngredients: { nameZh: string; isOwned: boolean }[];
  missingIngredients: { nameZh: string }[];
  substitutions: { originalNameZh: string; substituteNameZh: string; score: number }[];
  missingTools: { nameZh: string; alternative: string }[];
  alternativeTools: { nameZh: string; alternative: string; score: number }[];
  reasons: string[];
  difficulty: string;
  estimatedAbv: number | null;
  method: string;
}

export async function getRecommendations(input: RecommendationInput): Promise<RecommendationResult[]> {
  const {
    ingredientIds,
    tasteTagSlugs = [],
    maxMissingIngredients = 2,
    allowSubstitutions = true,
    scenario,
    toolSlugs = [],
    userId,
    preferredAbv,
  } = input;

  const ownedIngredientSet = new Set(ingredientIds);

  // 一次性获取所有鸡尾酒及其关联数据
  const cocktails = await prisma.cocktail.findMany({
    where: { isPublished: true },
    include: {
      ingredients: {
        include: { ingredient: true },
      },
      tasteTags: {
        include: { tasteTag: true },
      },
      tools: {
        include: { tool: true },
      },
    },
  });

  // 获取用户收藏 (N+1 防治: 一次性读取)
  let favoriteCocktailIds = new Set<string>();
  if (userId) {
    const favorites = await prisma.favorite.findMany({
      where: { userId },
      select: { cocktailId: true },
    });
    favoriteCocktailIds = new Set(favorites.map((f) => f.cocktailId));
  }

  // 获取所有替代关系
  const substitutions = await prisma.ingredientSubstitution.findMany();

  // 口味标签权重 - 用户偏好使用默认权重
  const userTasteWeights = new Set(tasteTagSlugs);

  // 场景规则
  const scenarioRule = scenario ? SCENARIO_RULES[scenario] : null;

  const results: RecommendationResult[] = [];

  for (const cocktail of cocktails) {
    let score = 0;
    const reasons: string[] = [];
    const ownedIngredients: { nameZh: string; isOwned: boolean }[] = [];
    const missingIngredients: { nameZh: string }[] = [];
    const matchedSubstitutions: { originalNameZh: string; substituteNameZh: string; score: number }[] = [];
    const scoreDetail: number[] = [];
    let availableScore = 0;

    // 6.1 过滤必需原料 (排除家庭常备、装饰材料、可选材料)
    const requiredIngredients = cocktail.ingredients.filter(
      (ci) => !ci.isOptional && !ci.isGarnish && ci.ingredient.affectsAvailability
    );

    // 装饰材料 (不影响可制作判断, 但显示出来)
    const garnishIngredients = cocktail.ingredients.filter((ci) => ci.isGarnish);

    // 可选材料
    const optionalIngredients = cocktail.ingredients.filter(
      (ci) => ci.isOptional && !ci.isGarnish
    );

    let missingRequiredCount = 0;

    for (const ci of requiredIngredients) {
      if (ownedIngredientSet.has(ci.ingredientId)) {
        ownedIngredients.push({ nameZh: ci.ingredient.nameZh, isOwned: true });
      } else {
        // 检查家庭常备材料
        if (ci.ingredient.isPantryStaple && !ci.ingredient.affectsAvailability) {
          ownedIngredients.push({ nameZh: ci.ingredient.nameZh, isOwned: true });
          continue;
        }

        // 检查替代关系
        let foundSub = false;
        if (allowSubstitutions) {
          const subsForIngredient = substitutions.filter(
            (s) => s.sourceIngredientId === ci.ingredientId && ownedIngredientSet.has(s.substituteIngredientId)
          );
          if (subsForIngredient.length > 0) {
            // 使用最高评分的替代
            const bestSub = subsForIngredient.reduce((best, cur) =>
              cur.score > best.score ? cur : best, subsForIngredient[0]);

            // 查找替代材料名称
            const subIngredient = cocktail.ingredients.find(
              (ci2) => ci2.ingredientId === bestSub.substituteIngredientId
            );
            const substituteName = subIngredient?.ingredient.nameZh ?? "替代品";

            matchedSubstitutions.push({
              originalNameZh: ci.ingredient.nameZh,
              substituteNameZh: substituteName,
              score: bestSub.score,
            });
            foundSub = true;
          }
        }

        if (!foundSub) {
          missingRequiredCount++;
          missingIngredients.push({ nameZh: ci.ingredient.nameZh });
        }
      }
    }

    // 材料得分 (40 分)
    availableScore += 40;
    if (requiredIngredients.length === 0) {
      score += 40;
    } else {
      const materialRatio = (requiredIngredients.length - missingRequiredCount) / requiredIngredients.length;
      score += Math.round(materialRatio * 40);
    }
    scoreDetail.push(Math.round(((requiredIngredients.length - missingRequiredCount) / (requiredIngredients.length || 1)) * 40));

    // 6.2 工具匹配 (10 分)
    availableScore += 10;
    const requiredTools = cocktail.tools.filter((ct) => ct.isRequired);
    const missingTools: { nameZh: string; alternative: string }[] = [];
    const alternativeTools: { nameZh: string; alternative: string; score: number }[] = [];
    let toolScore = 0;

    if (requiredTools.length === 0) {
      toolScore = 10;
    } else {
      for (const ct of requiredTools) {
        if (toolSlugs.includes(ct.tool.slug)) {
          toolScore += Math.round(10 / requiredTools.length);
        } else {
          // 检查家庭替代
          const alt = TOOL_ALTERNATIVES[ct.tool.slug];
          if (alt) {
            if (alt.toolNameZh === "搅拌机") {
              missingTools.push({ nameZh: alt.toolNameZh, alternative: alt.alternative });
              toolScore += 0;
            } else {
              alternativeTools.push({
                nameZh: alt.toolNameZh,
                alternative: alt.alternative,
                score: alt.score,
              });
              toolScore += Math.round((10 / requiredTools.length) * (alt.score / 100));
            }
          } else {
            missingTools.push({ nameZh: ct.tool.nameZh, alternative: "无可替代" });
          }
        }
      }
    }
    score += Math.min(toolScore, 10);
    scoreDetail.push(toolScore);

    if (alternativeTools.length > 0) {
      reasons.push(`缺少${alternativeTools.map((t) => t.nameZh).join("、")}, 可使用${alternativeTools.map((t) => t.alternative).join("、")}代替`);
    }

    // 6.4 口味标签匹配 (20 分)
    availableScore += 20;
    const cocktailTags = cocktail.tasteTags; // CocktailTasteTag with weight
    if (tasteTagSlugs.length > 0 && cocktailTags.length > 0) {
      let matchedWeightSum = 0;
      let totalWeightSum = 0;

      for (const ct of cocktailTags) {
        totalWeightSum += ct.weight;
        if (userTasteWeights.has(ct.tasteTag.slug)) {
          matchedWeightSum += ct.weight;
        }
      }

      const tasteScore = totalWeightSum > 0
        ? Math.round((matchedWeightSum / totalWeightSum) * 20)
        : 0;
      score += tasteScore;
      scoreDetail.push(tasteScore);
    } else if (tasteTagSlugs.length === 0) {
      score += 10;
      scoreDetail.push(10);
    } else {
      scoreDetail.push(0);
    }

    // 6.3 收藏偏好 (10 分)
    availableScore += 10;
    if (userId && favoriteCocktailIds.has(cocktail.id)) {
      score += 10;
      scoreDetail.push(10);
      reasons.push("你的收藏");
    } else {
      scoreDetail.push(0);
    }

    // 6.5 场景推荐 (10 分)
    availableScore += 10;
    if (scenarioRule) {
      let scenarioMatch = 0;
      const maxScenario = 3; // 3个条件

      // 口味匹配
      const cocktailTagSlugs = cocktail.tasteTags.map((ct) => ct.tasteTag.slug);
      const matchedTaste = scenarioRule!.preferredTastes.some((t) => cocktailTagSlugs.includes(t));
      if (matchedTaste) scenarioMatch++;

      // ABV 匹配
      const abv = cocktail.estimatedAbv ?? 0;
      if (scenarioRule.preferredAbv === "LOW" && abv <= 10) scenarioMatch++;
      else if (scenarioRule.preferredAbv === "LOW_TO_MEDIUM" && abv <= 25) scenarioMatch++;
      else if (scenarioRule.preferredAbv === "ANY") scenarioMatch++;

      // 难度匹配
      const difficultyOrder = { "EASY": 0, "MEDIUM": 1, "HARD": 2 };
      const maxAllowed = difficultyOrder[scenarioRule.maxDifficulty as keyof typeof difficultyOrder] ?? 2;
      const actualDiff = difficultyOrder[cocktail.difficulty as keyof typeof difficultyOrder] ?? 2;
      if (actualDiff <= maxAllowed) scenarioMatch++;

      const scenarioScore = Math.round((scenarioMatch / maxScenario) * 10);
      score += scenarioScore;
      scoreDetail.push(scenarioScore);
      if (scenarioMatch >= 2) {
        reasons.push(`适合${scenarioRule.label}场景`);
      }
    } else {
      scoreDetail.push(5); // 默认中性
      score += 5;
      availableScore += 5;
    }

    // ABV 偏好 (10 分)
    availableScore += 10;
    const estimatedAbv = cocktail.estimatedAbv ?? 0;
    if (preferredAbv) {
      const abv = estimatedAbv;
      let abvScore = 0;
      if (preferredAbv === "LOW" && abv <= 10) abvScore = 10;
      else if (preferredAbv === "LOW" && abv <= 20) abvScore = 5;
      else if (preferredAbv === "MEDIUM" && abv >= 10 && abv <= 30) abvScore = 10;
      else if (preferredAbv === "MEDIUM" && (abv < 10 || abv <= 40)) abvScore = 5;
      else if (preferredAbv === "HIGH" && abv >= 25) abvScore = 10;
      else if (preferredAbv === "HIGH" && abv >= 15) abvScore = 5;
      score += abvScore;
      scoreDetail.push(abvScore);
    } else {
      scoreDetail.push(0);
    }

    // 确定匹配类型
    let matchType: RecommendationResult["matchType"];
    if (missingRequiredCount === 0 && matchedSubstitutions.length === 0) {
      matchType = "FULL_MATCH";
    } else if (matchedSubstitutions.length > 0 && missingRequiredCount === 0) {
      matchType = "SUBSTITUTION_MATCH";
    } else if (missingRequiredCount === 1) {
      matchType = "MISSING_ONE";
    } else if (missingRequiredCount === 2) {
      matchType = "MISSING_TWO";
    } else {
      matchType = "NOT_RECOMMENDED";
    }

    // 过滤不可推荐的 (缺少材料超过 maxMissingIngredients 且没有替代)
    if (missingRequiredCount > maxMissingIngredients && matchedSubstitutions.length === 0) {
      continue;
    }

    // 添加可选材料的显示
    for (const ci of optionalIngredients) {
      if (ownedIngredientSet.has(ci.ingredientId)) {
        ownedIngredients.push({ nameZh: `${ci.ingredient.nameZh}(可选)`, isOwned: true });
      } else {
        missingIngredients.push({ nameZh: `${ci.ingredient.nameZh}(可选)` });
      }
    }

    // 添加装饰材料
    for (const ci of garnishIngredients) {
      if (ownedIngredientSet.has(ci.ingredientId)) {
        ownedIngredients.push({ nameZh: `${ci.ingredient.nameZh}(装饰)`, isOwned: true });
      }
      // 装饰材料不加入 missingIngredients
    }

    results.push({
      cocktailId: cocktail.id,
      cocktailNameZh: cocktail.nameZh,
      cocktailNameEn: cocktail.nameEn,
      slug: cocktail.slug,
      imageUrl: cocktail.imageUrl,
      score: Math.min(score, 100),
      matchType,
      ownedIngredients,
      missingIngredients,
      substitutions: matchedSubstitutions,
      missingTools,
      alternativeTools,
      reasons,
      difficulty: cocktail.difficulty,
      estimatedAbv: cocktail.estimatedAbv,
      method: cocktail.method,
    });
  }

  // 按评分降序排列
  results.sort((a, b) => b.score - a.score);

  return results;
}
