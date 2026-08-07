"use client";

import { useEffect, useState, useCallback } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { CocktailCard } from "@/components/cocktail/CocktailCard";
import { Heart } from "lucide-react";

interface FavoriteItem {
  id: string;
  cocktailId: string;
  createdAt: string;
  cocktail: {
    id: string;
    slug: string;
    nameZh: string;
    nameEn: string;
    difficulty: string;
    estimatedAbv: number | null;
    glassType: string;
    imageUrl: string | null;
    tasteTags: { tasteTag: { nameZh: string; slug: string } }[];
  };
}

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFavorites = useCallback(async () => {
    try {
      const res = await fetch("/api/favorites");
      const data = await res.json();
      if (data.success) {
        setFavorites(data.data.favorites || []);
      }
    } catch (err) {
      console.error("加载收藏失败:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchFavorites(); }, [fetchFavorites]);

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="mb-6 flex items-center gap-2 text-3xl font-bold text-[#f5f5f5]">
          <Heart className="h-7 w-7 text-[#ef4444]" /> 我的收藏
        </h1>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#d4a24e] border-t-transparent" />
          </div>
        ) : favorites.length === 0 ? (
          <div className="py-20 text-center">
            <Heart className="mx-auto h-12 w-12 text-[#6b7280]" />
            <p className="mt-4 text-lg text-[#6b7280]">还没有收藏任何配方</p>
            <p className="mt-1 text-sm text-[#6b7280]">浏览配方库，收藏你喜欢的鸡尾酒</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {favorites.map((fav) => (
              <CocktailCard
                key={fav.id}
                slug={fav.cocktail.slug}
                nameZh={fav.cocktail.nameZh}
                nameEn={fav.cocktail.nameEn}
                imageUrl={fav.cocktail.imageUrl}
                difficulty={fav.cocktail.difficulty}
                estimatedAbv={fav.cocktail.estimatedAbv}
                glassType={fav.cocktail.glassType}
                tags={fav.cocktail.tasteTags}
              />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
