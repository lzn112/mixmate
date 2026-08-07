"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { CocktailCard } from "@/components/cocktail/CocktailCard";
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from "lucide-react";
import type { CocktailWithRelations } from "@/services/cocktail.service";

function CocktailsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [cocktails, setCocktails] = useState<CocktailWithRelations[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get("search") || "");

  const page = Number(searchParams.get("page") || "1");
  const difficulty = searchParams.get("difficulty") || "";
  const method = searchParams.get("method") || "";
  const tasteTag = searchParams.get("tasteTag") || "";
  const baseSpirit = searchParams.get("baseSpirit") || "";

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (page > 1) params.set("page", String(page));
      if (difficulty) params.set("difficulty", difficulty);
      if (method) params.set("method", method);
      if (tasteTag) params.set("tasteTag", tasteTag);
      if (baseSpirit) params.set("baseSpirit", baseSpirit);

      const res = await fetch(`/api/cocktails?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setCocktails(data.data.cocktails || []);
        setTotal(data.data.total || 0);
      }
    } catch (err) {
      console.error("加载配方失败:", err);
    } finally {
      setLoading(false);
    }
  }, [search, page, difficulty, method, tasteTag, baseSpirit]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    if (key !== "page") params.set("page", "1");
    router.push(`/cocktails?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam("search", search);
  };

  const baseSpirits = [
    { slug: "gin", label: "金酒" },
    { slug: "vodka", label: "伏特加" },
    { slug: "white-rum", label: "白朗姆" },
    { slug: "dark-rum", label: "深色朗姆" },
    { slug: "whiskey", label: "威士忌" },
    { slug: "tequila", label: "龙舌兰" },
    { slug: "brandy", label: "白兰地" },
  ];

  const difficulties = [
    { value: "EASY", label: "简单" },
    { value: "MEDIUM", label: "中等" },
    { value: "HARD", label: "困难" },
  ];

  const totalPages = Math.ceil(total / 12);

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="mb-6 text-3xl font-bold text-[#f5f5f5]">配方库</h1>

        {/* Search & filters */}
        <div className="mb-6 space-y-4">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜索配方名称、原料..."
                className="w-full rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] py-2.5 pl-10 pr-4 text-sm text-[#f5f5f5] placeholder-[#6b7280] focus:border-[#d4a24e] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-[#d4a24e] px-4 py-2.5 text-sm font-medium text-[#0f0f0f] hover:bg-[#e8c776]"
            >
              搜索
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-1 text-sm text-[#9ca3af]">
              <SlidersHorizontal className="h-4 w-4" />
              筛选:
            </div>

            {/* Base spirit filter */}
            <select
              value={baseSpirit}
              onChange={(e) => updateParam("baseSpirit", e.target.value)}
              className="rounded-md border border-[#2a2a2a] bg-[#1a1a1a] px-3 py-1 text-sm text-[#f5f5f5] focus:border-[#d4a24e] focus:outline-none"
            >
              <option value="">全部基酒</option>
              {baseSpirits.map((s) => (
                <option key={s.slug} value={s.slug}>{s.label}</option>
              ))}
            </select>

            {/* Difficulty filter */}
            <select
              value={difficulty}
              onChange={(e) => updateParam("difficulty", e.target.value)}
              className="rounded-md border border-[#2a2a2a] bg-[#1a1a1a] px-3 py-1 text-sm text-[#f5f5f5] focus:border-[#d4a24e] focus:outline-none"
            >
              <option value="">全部难度</option>
              {difficulties.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>

            {/* Clear filters */}
            {(difficulty || method || tasteTag || baseSpirit) && (
              <button
                onClick={() => router.push("/cocktails")}
                className="rounded-md bg-[#ef4444]/20 px-3 py-1 text-sm text-[#ef4444] hover:bg-[#ef4444]/30"
              >
                清除筛选
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#d4a24e] border-t-transparent" />
          </div>
        ) : cocktails.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-lg text-[#6b7280]">没有找到匹配的配方</p>
            <p className="mt-2 text-sm text-[#6b7280]">试试调整搜索条件</p>
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {cocktails.map((c) => (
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

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                <button
                  onClick={() => updateParam("page", String(page - 1))}
                  disabled={page <= 1}
                  className="rounded-lg border border-[#2a2a2a] p-2 text-[#9ca3af] hover:bg-[#1a1a1a] disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-sm text-[#9ca3af]">
                  {page} / {totalPages}
                </span>
                <button
                  onClick={() => updateParam("page", String(page + 1))}
                  disabled={page >= totalPages}
                  className="rounded-lg border border-[#2a2a2a] p-2 text-[#9ca3af] hover:bg-[#1a1a1a] disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}

export default function CocktailsPage() {
  return (
    <Suspense fallback={
      <>
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 py-8">
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#d4a24e] border-t-transparent" />
          </div>
        </main>
      </>
    }>
      <CocktailsContent />
    </Suspense>
  );
}
