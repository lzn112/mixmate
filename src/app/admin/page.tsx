"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Martini, Beer, Tag, Users } from "lucide-react";

export default function AdminPage() {
  const [stats, setStats] = useState({ cocktails: 0, ingredients: 0, tags: 0, users: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await fetch("/api/admin/stats");
        const data = await res.json();
        if (data.success) {
          setStats({
            cocktails: data.data.cocktailCount || 0,
            ingredients: data.data.ingredientCount || 0,
            tags: data.data.tasteTagCount || 0,
            users: data.data.userCount || 0,
          });
        }
      } catch (err) {
        console.error("加载管理数据失败:", err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 py-20 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#d4a24e] border-t-transparent" />
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="mb-8 text-3xl font-bold text-[#f5f5f5]">管理后台</h1>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-[#d4a24e]/20 p-3">
                <Martini className="h-6 w-6 text-[#d4a24e]" />
              </div>
              <div>
                <p className="text-sm text-[#6b7280]">配方总数</p>
                <p className="text-2xl font-bold text-[#f5f5f5]">{stats.cocktails}</p>
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-[#22c55e]/20 p-3">
                <Beer className="h-6 w-6 text-[#22c55e]" />
              </div>
              <div>
                <p className="text-sm text-[#6b7280]">原料总数</p>
                <p className="text-2xl font-bold text-[#f5f5f5]">{stats.ingredients}</p>
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-[#3b82f6]/20 p-3">
                <Tag className="h-6 w-6 text-[#3b82f6]" />
              </div>
              <div>
                <p className="text-sm text-[#6b7280]">风味标签</p>
                <p className="text-2xl font-bold text-[#f5f5f5]">{stats.tags}</p>
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-[#f59e0b]/20 p-3">
                <Users className="h-6 w-6 text-[#f59e0b]" />
              </div>
              <div>
                <p className="text-sm text-[#6b7280]">用户数</p>
                <p className="text-2xl font-bold text-[#f5f5f5]">{stats.users}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] p-6">
          <h2 className="mb-4 text-lg font-bold text-[#f5f5f5]">快捷操作</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link href="/cocktails" className="rounded-lg border border-[#2a2a2a] px-4 py-3 text-sm text-[#9ca3af] hover:bg-[#242424] hover:text-[#f5f5f5]">
              配方管理 - 查看和管理所有配方
            </Link>
            <Link href="/my-bar" className="rounded-lg border border-[#2a2a2a] px-4 py-3 text-sm text-[#9ca3af] hover:bg-[#242424] hover:text-[#f5f5f5]">
              原料管理 - 管理材料分类和属性
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
