import { describe, it, expect } from "vitest";
import {
  cocktailQuerySchema,
  addInventorySchema,
  recommendRequestSchema,
  addFavoriteSchema,
  createCocktailSchema,
} from "@/schemas";

describe("Zod Schemas - 参数校验", () => {
  describe("cocktailQuerySchema", () => {
    it("默认值正确", () => {
      const result = cocktailQuerySchema.parse({});
      expect(result.page).toBe(1);
      expect(result.pageSize).toBe(12);
      expect(result.sortBy).toBe("nameZh");
      expect(result.sortOrder).toBe("asc");
    });

    it("无效难度应报错", () => {
      expect(() => cocktailQuerySchema.parse({ difficulty: "SUPER_HARD" })).toThrow();
    });

    it("pageSize 最大 50", () => {
      expect(() => cocktailQuerySchema.parse({ pageSize: 100 })).toThrow();
    });
  });

  describe("addInventorySchema", () => {
    it("基本添加正确", () => {
      const result = addInventorySchema.parse({ ingredientId: "abc123" });
      expect(result.quantity).toBe(1);
      expect(result.unit).toBe("瓶");
    });

    it("缺少 ingredientId 应报错", () => {
      expect(() => addInventorySchema.parse({})).toThrow();
    });
  });

  describe("recommendRequestSchema", () => {
    it("空原料列表正确", () => {
      const result = recommendRequestSchema.parse({ ingredientIds: [] });
      expect(result.maxMissingIngredients).toBe(2);
      expect(result.allowSubstitutions).toBe(true);
    });

    it("maxMissingIngredients 超过范围应报错", () => {
      expect(() =>
        recommendRequestSchema.parse({ ingredientIds: [], maxMissingIngredients: 10 })
      ).toThrow();
    });
  });

  describe("addFavoriteSchema", () => {
    it("正确添加收藏", () => {
      const result = addFavoriteSchema.parse({ cocktailId: "c001" });
      expect(result.cocktailId).toBe("c001");
    });
  });

  describe("createCocktailSchema", () => {
    it("完整配方校验正确", () => {
      const result = createCocktailSchema.parse({
        slug: "test-cocktail",
        nameZh: "测试鸡尾酒",
        nameEn: "Test Cocktail",
        instructions: ["步骤1", "步骤2"],
        difficulty: "EASY",
        method: "SHAKE",
        glassType: "高球杯",
        prepTimeMinutes: 5,
        ingredients: [{ ingredientId: "i1", amount: 30, unit: "ml", sortOrder: 1 }],
      });
      expect(result.slug).toBe("test-cocktail");
      expect(result.ingredients.length).toBe(1);
    });

    it("缺少指令应报错", () => {
      expect(() =>
        createCocktailSchema.parse({
          slug: "test",
          nameZh: "测试",
          nameEn: "Test",
          difficulty: "EASY",
          method: "SHAKE",
          glassType: "杯",
          prepTimeMinutes: 1,
          ingredients: [],
        })
      ).toThrow();
    });
  });
});
