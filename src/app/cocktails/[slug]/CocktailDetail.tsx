"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Clock, Gauge, Flame, BookOpen, Check, X, ChevronDown, ChevronUp,
  ShoppingCart,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CocktailData {
  id: string;
  slug: string;
  nameZh: string;
  nameEn: string;
  description: string | null;
  history: string | null;
  instructions: string[];
  difficulty: string;
  method: string;
  glassType: string;
  prepTimeMinutes: number;
  estimatedAbv: number | null;
  imageUrl: string | null;
  ingredients: {
    ingredientId: string;
    amount: number;
    unit: string;
    isOptional: boolean;
    isGarnish: boolean;
    sortOrder: number;
    note: string | null;
    ingredient: {
      id: string;
      nameZh: string;
      nameEn: string;
      slug: string;
      category: string;
      isAlcoholic: boolean;
      defaultAbv: number | null;
    };
  }[];
  tasteTags: {
    tasteTag: {
      id: string;
      slug: string;
      nameZh: string;
      nameEn: string;
    };
  }[];
}

const difficultyLabel: Record<string, string> = {
  EASY: "简单",
  MEDIUM: "中等",
  HARD: "困难",
};

const methodLabel: Record<string, string> = {
  SHAKE: "摇和法",
  STIR: "搅拌法",
  BUILD: "直调法",
  BLEND: "搅拌机法",
  MUDDLE: "捣碎法",
  LAYER: "分层法",
};

export function CocktailDetail({ slug }: { slug: string }) {
  const [cocktail, setCocktail] = useState<CocktailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(`/api/cocktails/${slug}`);
        const data = await res.json();
        if (data.success) {
          setCocktail(data.data);
        } else {
          setError(data.error?.message || "加载失败");
        }
      } catch {
        setError("网络错误");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [slug]);

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#d4a24e] border-t-transparent" />
      </main>
    );
  }

  if (error || !cocktail) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-lg text-[#ef4444]">{error || "配方不存在"}</p>
        <Link href="/cocktails" className="mt-4 inline-block text-[#d4a24e] hover:underline">
          返回配方库
        </Link>
      </main>
    );
  }

  const mainIngredients = cocktail.ingredients.filter((i) => !i.isGarnish).sort((a, b) => a.sortOrder - b.sortOrder);
  const garnishes = cocktail.ingredients.filter((i) => i.isGarnish);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      {/* Breadcrumb */}
      <div className="mb-6 text-sm text-[#6b7280]">
        <Link href="/" className="hover:text-[#d4a24e]">首页</Link>
        <span className="mx-2">/</span>
        <Link href="/cocktails" className="hover:text-[#d4a24e]">配方库</Link>
        <span className="mx-2">/</span>
        <span className="text-[#f5f5f5]">{cocktail.nameZh}</span>
      </div>

      {/* Header */}
      <div className="mb-8">
        <h1 className="mb-2 text-4xl font-bold text-[#f5f5f5]">{cocktail.nameZh}</h1>
        <p className="text-lg text-[#6b7280]">{cocktail.nameEn}</p>
      </div>

      {/* Image */}
      <div className="mb-8 overflow-hidden rounded-xl border border-[#2a2a2a] bg-[#1a1a1a]">
        {cocktail.imageUrl ? (
          <img src={cocktail.imageUrl} alt={cocktail.nameZh} className="aspect-video w-full object-cover" />
        ) : (
          <div className="flex aspect-video items-center justify-center bg-[#242424]">
            <div className="text-center">
              <span className="text-6xl">🍸</span>
              <p className="mt-3 text-sm text-[#6b7280]">{cocktail.glassType}</p>
            </div>
          </div>
        )}
      </div>

      {/* Quick info */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] p-3 text-center">
          <Gauge className="mx-auto mb-1 h-5 w-5 text-[#d4a24e]" />
          <p className="text-xs text-[#6b7280]">酒精度</p>
          <p className="text-lg font-bold text-[#f5f5f5]">{cocktail.estimatedAbv ?? "N/A"}%</p>
        </div>
        <div className="rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] p-3 text-center">
          <Clock className="mx-auto mb-1 h-5 w-5 text-[#d4a24e]" />
          <p className="text-xs text-[#6b7280]">制作时长</p>
          <p className="text-lg font-bold text-[#f5f5f5]">{cocktail.prepTimeMinutes} 分钟</p>
        </div>
        <div className="rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] p-3 text-center">
          <Flame className="mx-auto mb-1 h-5 w-5 text-[#d4a24e]" />
          <p className="text-xs text-[#6b7280]">难度</p>
          <p className="text-lg font-bold text-[#f5f5f5]">{difficultyLabel[cocktail.difficulty]}</p>
        </div>
        <div className="rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] p-3 text-center">
          <BookOpen className="mx-auto mb-1 h-5 w-5 text-[#d4a24e]" />
          <p className="text-xs text-[#6b7280]">制作方式</p>
          <p className="text-sm font-bold text-[#f5f5f5]">{methodLabel[cocktail.method] ?? cocktail.method}</p>
        </div>
      </div>

      {/* Description */}
      {cocktail.description && (
        <div className="mb-8">
          <p className="leading-relaxed text-[#9ca3af]">{cocktail.description}</p>
        </div>
      )}

      {/* History */}
      {cocktail.history && (
        <div className="mb-8 rounded-lg border border-[#2a2a2a] bg-[#1a1a1a]">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="flex w-full items-center justify-between px-4 py-3 text-left"
          >
            <span className="font-medium text-[#f5f5f5]">历史故事</span>
            {showHistory ? <ChevronUp className="h-4 w-4 text-[#6b7280]" /> : <ChevronDown className="h-4 w-4 text-[#6b7280]" />}
          </button>
          {showHistory && (
            <div className="border-t border-[#2a2a2a] px-4 py-3 text-sm leading-relaxed text-[#9ca3af]">
              {cocktail.history}
            </div>
          )}
        </div>
      )}

      {/* Taste tags */}
      {cocktail.tasteTags.length > 0 && (
        <div className="mb-8">
          <h3 className="mb-3 text-lg font-bold text-[#f5f5f5]">风味标签</h3>
          <div className="flex flex-wrap gap-2">
            {cocktail.tasteTags.map((tt) => (
              <span
                key={tt.tasteTag.id}
                className="rounded-full bg-[#a3d977]/15 px-3 py-1 text-sm text-[#a3d977]"
              >
                {tt.tasteTag.nameZh}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Ingredients */}
      <div className="mb-8">
        <h3 className="mb-3 text-lg font-bold text-[#f5f5f5]">原料清单</h3>
        <div className="space-y-2 rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] p-4">
          {mainIngredients.map((ci) => (
            <div
              key={`${ci.ingredientId}-${ci.sortOrder}`}
              className="flex items-center justify-between border-b border-[#2a2a2a] pb-2 last:border-0 last:pb-0"
            >
              <div className="flex items-center gap-2">
                <span className="text-[#f5f5f5]">{ci.ingredient.nameZh}</span>
                {ci.isOptional && (
                  <span className="rounded bg-[#f59e0b]/20 px-1.5 py-0.5 text-xs text-[#f59e0b]">可选</span>
                )}
              </div>
              <span className="text-sm text-[#d4a24e]">
                {ci.amount > 0 ? `${ci.amount} ${ci.unit}` : ci.unit}
              </span>
            </div>
          ))}
          {garnishes.length > 0 && (
            <div className="mt-3 pt-2">
              <p className="mb-2 text-xs text-[#6b7280]">装饰：</p>
              {garnishes.map((ci) => (
                <div key={ci.ingredientId} className="flex items-center justify-between">
                  <span className="text-sm text-[#9ca3af]">{ci.ingredient.nameZh}</span>
                  <span className="text-sm text-[#6b7280]">{ci.unit}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <p className="mt-2 text-xs text-[#6b7280]">
          杯型: {cocktail.glassType} · 制作方式: {methodLabel[cocktail.method] ?? cocktail.method}
        </p>
      </div>

      {/* Instructions */}
      <div className="mb-8">
        <h3 className="mb-3 text-lg font-bold text-[#f5f5f5]">制作步骤</h3>
        <ol className="space-y-4">
          {cocktail.instructions.map((step, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#d4a24e] text-sm font-bold text-[#0f0f0f]">
                {i + 1}
              </span>
              <span className="pt-1 leading-relaxed text-[#9ca3af]">{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
