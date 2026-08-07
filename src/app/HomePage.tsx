"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight, Martini, TrendingUp, Baby, Search } from "lucide-react";
import { CocktailCard } from "@/components/cocktail/CocktailCard";
import type { CocktailWithRelations } from "@/services/cocktail.service";

interface Ingredient {
  id: string;
  slug: string;
  nameZh: string;
  nameEn: string;
  category: string;
}

const quickIngredients = [
  { slug: "gin", nameZh: "金酒" },
  { slug: "vodka", nameZh: "伏特加" },
  { slug: "white-rum", nameZh: "白朗姆酒" },
  { slug: "dark-rum", nameZh: "深色朗姆酒" },
  { slug: "whiskey", nameZh: "威士忌" },
  { slug: "tequila", nameZh: "龙舌兰" },
  { slug: "brandy", nameZh: "白兰地" },
  { slug: "cointreau", nameZh: "君度" },
  { slug: "coffee-liqueur", nameZh: "咖啡利口酒" },
  { slug: "campari", nameZh: "金巴利" },
  { slug: "sweet-vermouth", nameZh: "甜味美思" },
  { slug: "dry-vermouth", nameZh: "干味美思" },
  { slug: "baileys", nameZh: "百利甜" },
  { slug: "soda-water", nameZh: "苏打水" },
  { slug: "tonic-water", nameZh: "汤力水" },
  { slug: "cola", nameZh: "可乐" },
  { slug: "sprite", nameZh: "雪碧" },
  { slug: "orange-juice", nameZh: "橙汁" },
  { slug: "pineapple-juice", nameZh: "菠萝汁" },
  { slug: "lemon-juice", nameZh: "柠檬汁" },
  { slug: "lime-juice", nameZh: "青柠汁" },
  { slug: "sugar-syrup", nameZh: "糖浆" },
  { slug: "honey", nameZh: "蜂蜜" },
  { slug: "milk", nameZh: "牛奶" },
  { slug: "coffee", nameZh: "咖啡" },
  { slug: "egg-white", nameZh: "蛋清" },
  { slug: "mint", nameZh: "薄荷" },
  { slug: "ice", nameZh: "冰块" },
];

const tasteTags = [
  { slug: "sour", nameZh: "酸" },
  { slug: "sweet", nameZh: "甜" },
  { slug: "bitter", nameZh: "苦" },
  { slug: "refreshing", nameZh: "清爽" },
  { slug: "fruity", nameZh: "果香" },
  { slug: "rich", nameZh: "浓郁" },
  { slug: "creamy", nameZh: "奶油感" },
  { slug: "herbal", nameZh: "草本" },
  { slug: "smoky", nameZh: "烟熏" },
  { slug: "coffee", nameZh: "咖啡风味" },
  { slug: "easy-drinking", nameZh: "易入口" },
  { slug: "low-abv", nameZh: "低酒精" },
];

export function HomePage() {
  const router = useRouter();
  const [selectedIngredients, setSelectedIngredients] = useState<Set<string>>(new Set());
  const [selectedTastes, setSelectedTastes] = useState<Set<string>>(new Set());
  const [allIngredients, setAllIngredients] = useState<Ingredient[]>([]);
  const [featured, setFeatured] = useState<CocktailWithRelations[]>([]);
  const [easyCocktails, setEasyCocktails] = useState<CocktailWithRelations[]>([]);
  const [lowAbvCocktails, setLowAbvCocktails] = useState<CocktailWithRelations[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [ingRes, featRes, easyRes, lowRes] = await Promise.all([
          fetch("/api/ingredients"),
          fetch("/api/cocktails?isFeatured=true&pageSize=6"),
          fetch("/api/cocktails?difficulty=EASY&pageSize=4"),
          fetch("/api/cocktails?abvMax=10&pageSize=4&sortBy=estimatedAbv"),
        ]);
        const ingData = await ingRes.json();
        const featData = await featRes.json();
        const easyData = await easyRes.json();
        const lowData = await lowRes.json();

        if (ingData.success) setAllIngredients(ingData.data.ingredients || []);
        if (featData.success) setFeatured(featData.data.cocktails || []);
        if (easyData.success) setEasyCocktails(easyData.data.cocktails || []);
        if (lowData.success) setLowAbvCocktails(lowData.data.cocktails || []);
      } catch (err) {
        console.error("加载首页数据失败:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const toggleIngredient = useCallback((slug: string) => {
    setSelectedIngredients((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }, []);

  const toggleTaste = useCallback((slug: string) => {
    setSelectedTastes((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }, []);

  const handleRecommend = () => {
    const ingSlugs = Array.from(selectedIngredients);
    const ingIds = ingSlugs
      .map((slug) => allIngredients.find((i) => i.slug === slug)?.id)
      .filter(Boolean) as string[];
    const tasteSlugs = Array.from(selectedTastes);

    const params = new URLSearchParams();
    ingIds.forEach((id) => params.append("ingredients", id));
    tasteSlugs.forEach((t) => params.append("tastes", t));

    router.push(`/recommend?${params.toString()}`);
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#d4a24e] border-t-transparent" />
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      {/* Hero */}
      <section className="mb-12 text-center">
        <h1 className="mb-3 text-4xl font-bold tracking-tight text-[#f5f5f5] sm:text-5xl">
          <span className="text-[#d4a24e]">MixMate</span> 智能调酒助手
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-[#9ca3af]">
          选择你手边的材料，发现今天可以调制的鸡尾酒
        </p>
      </section>

      {/* Quick select */}
      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-[#f5f5f5]">
          <Sparkles className="h-5 w-5 text-[#d4a24e]" />
          我有什么材料
        </h2>
        <div className="flex flex-wrap gap-2">
          {quickIngredients.map((ing) => {
            const isSelected = selectedIngredients.has(ing.slug);
            return (
              <button
                key={ing.slug}
                onClick={() => toggleIngredient(ing.slug)}
                className={`rounded-full px-3 py-1.5 text-sm transition-all ${
                  isSelected
                    ? "bg-[#d4a24e] text-[#0f0f0f] font-medium"
                    : "bg-[#1a1a1a] text-[#9ca3af] hover:bg-[#242424] hover:text-[#f5f5f5]"
                }`}
              >
                {ing.nameZh}
              </button>
            );
          })}
        </div>
      </section>

      {/* Taste preferences */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-bold text-[#f5f5f5]">风味偏好</h2>
        <div className="flex flex-wrap gap-2">
          {tasteTags.map((t) => {
            const isSelected = selectedTastes.has(t.slug);
            return (
              <button
                key={t.slug}
                onClick={() => toggleTaste(t.slug)}
                className={`rounded-full px-3 py-1.5 text-sm transition-all ${
                  isSelected
                    ? "bg-[#a3d977]/30 text-[#a3d977] border border-[#a3d977]/50"
                    : "bg-[#1a1a1a] text-[#9ca3af] hover:bg-[#242424]"
                }`}
              >
                {t.nameZh}
              </button>
            );
          })}
        </div>
      </section>

      {/* Recommend button */}
      <div className="mb-12 text-center">
        <button
          onClick={handleRecommend}
          disabled={selectedIngredients.size === 0}
          className="inline-flex items-center gap-2 rounded-xl bg-[#d4a24e] px-8 py-3 font-bold text-[#0f0f0f] transition-all hover:bg-[#e8c776] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Search className="h-5 w-5" />
          {selectedIngredients.size > 0
            ? `查看能调制的鸡尾酒 (已选 ${selectedIngredients.size} 种)`
            : "请先选择材料"}
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>

      {/* Featured */}
      {featured.length > 0 && (
        <section className="mb-12">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-[#f5f5f5]">
            <TrendingUp className="h-5 w-5 text-[#d4a24e]" />
            热门鸡尾酒
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((c) => (
              <CocktailCard
                key={c.id}
                slug={c.slug}
                nameZh={c.nameZh}
                nameEn={c.nameEn}
                imageUrl={c.imageUrl}
                difficulty={c.difficulty}
                estimatedAbv={c.estimatedAbv}
                glassType={c.glassType}
                tags={c.tasteTags}
              />
            ))}
          </div>
        </section>
      )}

      {/* Beginner */}
      {easyCocktails.length > 0 && (
        <section className="mb-12">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-[#f5f5f5]">
            <Baby className="h-5 w-5 text-[#22c55e]" />
            新手推荐
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {easyCocktails.map((c) => (
              <CocktailCard
                key={c.id}
                slug={c.slug}
                nameZh={c.nameZh}
                nameEn={c.nameEn}
                imageUrl={c.imageUrl}
                difficulty={c.difficulty}
                estimatedAbv={c.estimatedAbv}
                glassType={c.glassType}
                tags={c.tasteTags}
              />
            ))}
          </div>
        </section>
      )}

      {/* Low ABV */}
      {lowAbvCocktails.length > 0 && (
        <section className="mb-12">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-[#f5f5f5]">
            <Martini className="h-5 w-5 text-[#f59e0b]" />
            低酒精推荐
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {lowAbvCocktails.map((c) => (
              <CocktailCard
                key={c.id}
                slug={c.slug}
                nameZh={c.nameZh}
                nameEn={c.nameEn}
                imageUrl={c.imageUrl}
                difficulty={c.difficulty}
                estimatedAbv={c.estimatedAbv}
                glassType={c.glassType}
                tags={c.tasteTags}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
