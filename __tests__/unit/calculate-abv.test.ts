import { describe, it, expect } from "vitest";
import { calculateCocktailAbv } from "@/lib/calculate-abv";

describe("calculate-abv.ts - 酒精度计算", () => {
  it("无酒精配方应返回 0%", () => {
    const result = calculateCocktailAbv({
      ingredients: [
        { amount: 100, abv: 0, isAlcoholic: false },
        { amount: 50, abv: 0, isAlcoholic: false },
      ],
      method: "BUILD",
      hasIce: true,
    });
    expect(result.estimatedAbv).toBe(0);
  });

  it("纯伏特加直调加冰应约为 36.4% (10% 稀释)", () => {
    const result = calculateCocktailAbv({
      ingredients: [{ amount: 100, abv: 40, isAlcoholic: true }],
      method: "BUILD",
      hasIce: true,
    });
    expect(result.estimatedAbv).toBeCloseTo(36.4, 1);
  });

  it("摇和法加冰稀释 20%", () => {
    const result = calculateCocktailAbv({
      ingredients: [{ amount: 100, abv: 40, isAlcoholic: true }],
      method: "SHAKE",
      hasIce: true,
    });
    // 纯酒精 = 100 * 0.4 = 40ml, 总容积 = 100 * 1.2 = 120ml, ABV = 40/120 * 100 = 33.3%
    expect(result.estimatedAbv).toBeCloseTo(33.3, 1);
    expect(result.dilutionPercent).toBe(20);
  });

  it("搅拌法加冰稀释 15%", () => {
    const result = calculateCocktailAbv({
      ingredients: [{ amount: 100, abv: 40, isAlcoholic: true }],
      method: "STIR",
      hasIce: true,
    });
    expect(result.estimatedAbv).toBeCloseTo(34.8, 1);
    expect(result.dilutionPercent).toBe(15);
  });

  it("无冰不稀释", () => {
    const result = calculateCocktailAbv({
      ingredients: [{ amount: 100, abv: 40, isAlcoholic: true }],
      method: "BUILD",
      hasIce: false,
    });
    expect(result.estimatedAbv).toBe(40);
    expect(result.dilutionPercent).toBe(0);
  });

  it("混合配方正确计算", () => {
    // 金汤力: 金酒 45ml 40% + 汤力水 120ml 0%
    const result = calculateCocktailAbv({
      ingredients: [
        { amount: 45, abv: 40, isAlcoholic: true },
        { amount: 120, abv: 0, isAlcoholic: false },
      ],
      method: "BUILD",
      hasIce: true,
    });
    // 纯酒精 = 45 * 0.4 = 18ml, 总容积 = (45+120) * 1.1 = 181.5ml, ABV = 18/181.5 * 100 ≈ 9.9%
    expect(result.estimatedAbv).toBeCloseTo(9.9, 1);
  });

  it("多个含酒精原料混合计算", () => {
    // 长岛冰茶简化: 5种烈酒各15ml 40% + 柠檬汁22ml + 可乐45ml
    const result = calculateCocktailAbv({
      ingredients: [
        { amount: 15, abv: 40, isAlcoholic: true },
        { amount: 15, abv: 40, isAlcoholic: true },
        { amount: 15, abv: 40, isAlcoholic: true },
        { amount: 15, abv: 40, isAlcoholic: true },
        { amount: 15, abv: 40, isAlcoholic: true },
        { amount: 22, abv: 0, isAlcoholic: false },
        { amount: 45, abv: 0, isAlcoholic: false },
      ],
      method: "BUILD",
      hasIce: true,
    });
    expect(result.estimatedAbv).toBeGreaterThan(10);
    expect(result.estimatedAbv).toBeLessThan(20);
  });
});
