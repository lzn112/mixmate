"use client";

import { useEffect, useState, useCallback } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Plus, Trash2, Search, Star, GlassWater } from "lucide-react";
import { cn } from "@/lib/utils";

interface Ingredient {
  id: string;
  slug: string;
  nameZh: string;
  nameEn: string;
  category: string;
}

interface InventoryItem {
  id: string;
  ingredientId: string;
  ingredient: Ingredient;
  quantity: number;
  unit: string;
  isFavorite: boolean;
}

const CATEGORY_GROUPS: Record<string, string[]> = {
  "基酒": ["BASE_SPIRIT"],
  "利口酒": ["LIQUEUR"],
  "葡萄酒和加强酒": ["WINE", "FORTIFIED_WINE", "BEER"],
  "果汁": ["JUICE"],
  "碳酸饮料": ["SODA"],
  "糖浆": ["SYRUP"],
  "水果": ["FRUIT"],
  "香草和香料": ["HERB", "SPICE"],
  "乳制品": ["DAIRY"],
  "苦精": ["BITTERS"],
  "装饰": ["GARNISH"],
  "其他辅料": ["OTHER"],
};

export default function MyBarPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [allIngredients, setAllIngredients] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [addSearch, setAddSearch] = useState("");
  const [addCategory, setAddCategory] = useState("");

  const fetchInventory = useCallback(async () => {
    try {
      const [invRes, ingRes] = await Promise.all([
        fetch("/api/my-bar"),
        fetch("/api/ingredients"),
      ]);
      const invData = await invRes.json();
      const ingData = await ingRes.json();
      if (invData.success) setInventory(invData.data.inventory || []);
      if (ingData.success) setAllIngredients(ingData.data.ingredients || []);
    } catch (err) {
      console.error("加载酒柜失败:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchInventory(); }, [fetchInventory]);

  const myIngredientIds = new Set(inventory.map((i) => i.ingredientId));

  const handleAdd = async (ingredientId: string) => {
    try {
      const res = await fetch("/api/my-bar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ingredientId, quantity: 1, unit: "瓶" }),
      });
      if (res.ok) {
        setAddOpen(false);
        setAddSearch("");
        fetchInventory();
      }
    } catch (err) {
      console.error("添加失败:", err);
    }
  };

  const handleRemove = async (id: string) => {
    try {
      await fetch(`/api/my-bar?id=${id}`, { method: "DELETE" });
      fetchInventory();
    } catch (err) {
      console.error("删除失败:", err);
    }
  };

  const handleToggleFavorite = async (id: string, current: boolean) => {
    try {
      await fetch("/api/my-bar", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isFavorite: !current }),
      });
      fetchInventory();
    } catch (err) {
      console.error("更新失败:", err);
    }
  };

  const filtered = inventory.filter((item) =>
    item.ingredient.nameZh.includes(search) || item.ingredient.nameEn.toLowerCase().includes(search.toLowerCase())
  );

  const availableToAdd = allIngredients.filter(
    (ing) => !myIngredientIds.has(ing.id) &&
    (ing.nameZh.includes(addSearch) || ing.nameEn.toLowerCase().includes(addSearch.toLowerCase())) &&
    (!addCategory || ing.category === addCategory)
  );

  const categoryEntries = Object.entries(CATEGORY_GROUPS);

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-[#f5f5f5]">我的酒柜</h1>
          <button
            onClick={() => setAddOpen(!addOpen)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#d4a24e] px-4 py-2 text-sm font-medium text-[#0f0f0f] hover:bg-[#e8c776]"
          >
            <Plus className="h-4 w-4" /> 添加材料
          </button>
        </div>

        {/* Add panel */}
        {addOpen && (
          <div className="mb-6 rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] p-4">
            <div className="mb-3 flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]" />
                <input
                  type="text"
                  value={addSearch}
                  onChange={(e) => setAddSearch(e.target.value)}
                  placeholder="搜索原料..."
                  className="w-full rounded-md border border-[#2a2a2a] bg-[#242424] py-2 pl-9 pr-3 text-sm text-[#f5f5f5] placeholder-[#6b7280] focus:border-[#d4a24e] focus:outline-none"
                />
              </div>
              <select
                value={addCategory}
                onChange={(e) => setAddCategory(e.target.value)}
                className="rounded-md border border-[#2a2a2a] bg-[#242424] px-3 py-2 text-sm text-[#f5f5f5]"
              >
                <option value="">全部分类</option>
                {categoryEntries.map(([name, cats]) => (
                  <option key={name} value={cats[0]}>{name}</option>
                ))}
              </select>
            </div>
            <div className="max-h-48 space-y-1 overflow-y-auto">
              {availableToAdd.slice(0, 30).map((ing) => (
                <button
                  key={ing.id}
                  onClick={() => handleAdd(ing.id)}
                  className="flex w-full items-center justify-between rounded-md px-3 py-1.5 text-left text-sm text-[#9ca3af] hover:bg-[#242424] hover:text-[#f5f5f5]"
                >
                  <span>{ing.nameZh}</span>
                  <Plus className="h-3.5 w-3.5" />
                </button>
              ))}
              {availableToAdd.length === 0 && (
                <p className="px-3 py-2 text-xs text-[#6b7280]">没有找到匹配的原料</p>
              )}
            </div>
          </div>
        )}

        {/* Search my inventory */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索我的材料..."
            className="w-full rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] py-2.5 pl-10 pr-4 text-sm text-[#f5f5f5] placeholder-[#6b7280] focus:border-[#d4a24e] focus:outline-none"
          />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#d4a24e] border-t-transparent" />
          </div>
        ) : inventory.length === 0 ? (
          <div className="py-20 text-center">
            <GlassWater className="mx-auto h-12 w-12 text-[#6b7280]" />
            <p className="mt-4 text-lg text-[#6b7280]">你的酒柜还是空的</p>
            <p className="mt-1 text-sm text-[#6b7280]">点击上方 &ldquo;添加材料&rdquo; 开始建立你的酒柜</p>
          </div>
        ) : (
          <div className="space-y-6">
            {categoryEntries.map(([groupName, cats]) => {
              const groupItems = filtered.filter((item) =>
                cats.includes(item.ingredient.category)
              );
              if (groupItems.length === 0) return null;
              return (
                <div key={groupName}>
                  <h3 className="mb-2 text-sm font-medium text-[#6b7280]">{groupName}</h3>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {groupItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] px-3 py-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <button
                            onClick={() => handleToggleFavorite(item.id, item.isFavorite)}
                            className="shrink-0"
                          >
                            <Star
                              className={cn(
                                "h-4 w-4",
                                item.isFavorite ? "fill-[#f59e0b] text-[#f59e0b]" : "text-[#6b7280]"
                              )}
                            />
                          </button>
                          <span className="truncate text-sm text-[#f5f5f5]">{item.ingredient.nameZh}</span>
                          <span className="text-xs text-[#6b7280]">x{item.quantity}</span>
                        </div>
                        <button
                          onClick={() => handleRemove(item.id)}
                          className="ml-2 shrink-0 rounded p-1 text-[#6b7280] hover:bg-[#ef4444]/20 hover:text-[#ef4444]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
