"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import Link from "next/link";
import { Check, AlertTriangle, ShoppingCart, Star, Sparkles, Gauge } from "lucide-react";
import { cn } from "@/lib/utils";

interface Recommendation {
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
  reasons: string[];
  difficulty: string;
  estimatedAbv: number;
  method: string;
}

const matchTypeLabel: Record<string, string> = {
  FULL_MATCH: "全部齐全",
  SUBSTITUTION_MATCH: "可用替代品",
  MISSING_ONE: "只缺一种",
  MISSING_TWO: "缺两种",
  NOT_RECOMMENDED: "不推荐",
};

const matchTypeColor: Record<string, string> = {
  FULL_MATCH: "text-[#22c55e] bg-[#22c55e]/10",
  SUBSTITUTION_MATCH: "text-[#f59e0b] bg-[#f59e0b]/10",
  MISSING_ONE: "text-[#3b82f6] bg-[#3b82f6]/10",
  MISSING_TWO: "text-[#ef4444] bg-[#ef4444]/10",
  NOT_RECOMMENDED: "text-[#6b7280] bg-[#6b7280]/10",
};

function RecommendContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [groupBy, setGroupBy] = useState<"matchType" | "score">("matchType");

  const fetchRecommendations = useCallback(async () => {
    setLoading(true);
    const ingredients = searchParams.getAll("ingredients");
    const tastes = searchParams.getAll("tastes");

    if (ingredients.length === 0) {
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ingredientIds: ingredients,
          tasteTagSlugs: tastes,
          maxMissingIngredients: 2,
          allowSubstitutions: true,
          hasShaker: false,
          hasJigger: false,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setRecommendations(data.data.recommendations || []);
      }
    } catch (err) {
      console.error("推荐失败:", err);
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => { fetchRecommendations(); }, [fetchRecommendations]);

  const grouped = recommendations.reduce<Record<string, Recommendation[]>>((acc, r) => {
    const key = groupBy === "matchType" ? r.matchType : r.score >= 70 ? "高分推荐" : r.score >= 40 ? "可考虑" : "其他";
    if (!acc[key]) acc[key] = [];
    acc[key].push(r);
    return acc;
  }, {});

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="mb-2 text-3xl font-bold text-[#f5f5f5]">推荐结果</h1>
        <p className="mb-6 text-sm text-[#6b7280]">
          根据你现有的材料为你推荐可以制作的鸡尾酒
        </p>

        <div className="mb-6 flex gap-2">
          <button
            onClick={() => setGroupBy("matchType")}
            className={cn("rounded-lg px-4 py-2 text-sm", groupBy === "matchType" ? "bg-[#d4a24e] text-[#0f0f0f]" : "bg-[#1a1a1a] text-[#9ca3af]")}
          >
            按匹配分组
          </button>
          <button
            onClick={() => setGroupBy("score")}
            className={cn("rounded-lg px-4 py-2 text-sm", groupBy === "score" ? "bg-[#d4a24e] text-[#0f0f0f]" : "bg-[#1a1a1a] text-[#9ca3af]")}
          >
            按评分分组
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#d4a24e] border-t-transparent" />
          </div>
        ) : recommendations.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-lg text-[#6b7280]">
              {searchParams.getAll("ingredients").length === 0
                ? "请先在首页选择你的材料"
                : "没有找到可推荐的配方，试试添加更多材料"}
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(grouped).map(([group, items]) => (
              <div key={group}>
                <h2 className="mb-3 text-lg font-bold text-[#f5f5f5]">{group}</h2>
                <div className="space-y-3">
                  {items.map((r) => (
                    <Link
                      key={r.cocktailId}
                      href={`/cocktails/${r.slug}`}
                      className="block rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] p-4 transition-all hover:border-[#d4a24e]/50"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-lg font-bold text-[#f5f5f5]">{r.cocktailNameZh}</h3>
                          <p className="text-xs text-[#6b7280]">{r.cocktailNameEn}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-2xl font-bold text-[#d4a24e]">{r.score}</span>
                          <span className="text-xs text-[#6b7280]"> /100</span>
                          <span className={cn("ml-2 rounded-full px-2 py-0.5 text-xs", matchTypeColor[r.matchType])}>
                            {matchTypeLabel[r.matchType]}
                          </span>
                        </div>
                      </div>

                      <div className="mt-2 flex items-center gap-3 text-xs text-[#9ca3af]">
                        <span className="flex items-center gap-1"><Gauge className="h-3 w-3" />{r.estimatedAbv}%</span>
                        <span>{r.difficulty === "EASY" ? "简单" : r.difficulty === "MEDIUM" ? "中等" : "困难"}</span>
                      </div>

                      {r.reasons.length > 0 && (
                        <div className="mt-2 space-y-0.5">
                          {r.reasons.map((reason, i) => (
                            <p key={i} className="text-xs text-[#a3d977]">{reason}</p>
                          ))}
                        </div>
                      )}

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {r.ownedIngredients.map((ing) => (
                          <span key={ing.nameZh} className="inline-flex items-center gap-0.5 rounded bg-[#22c55e]/10 px-2 py-0.5 text-xs text-[#22c55e]">
                            <Check className="h-3 w-3" /> {ing.nameZh}
                          </span>
                        ))}
                        {r.substitutions.map((sub, i) => (
                          <span key={i} className="inline-flex items-center gap-0.5 rounded bg-[#f59e0b]/10 px-2 py-0.5 text-xs text-[#f59e0b]">
                            <AlertTriangle className="h-3 w-3" /> {sub.originalNameZh}→{sub.substituteNameZh}
                          </span>
                        ))}
                        {r.missingIngredients.map((ing) => (
                          <span key={ing.nameZh} className="inline-flex items-center gap-0.5 rounded bg-[#ef4444]/10 px-2 py-0.5 text-xs text-[#ef4444]">
                            <ShoppingCart className="h-3 w-3" /> {ing.nameZh}
                          </span>
                        ))}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}

export default function RecommendPage() {
  return (
    <Suspense fallback={
      <>
        <Navbar />
        <main className="mx-auto max-w-4xl px-4 py-8">
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#d4a24e] border-t-transparent" />
          </div>
        </main>
      </>
    }>
      <RecommendContent />
    </Suspense>
  );
}
