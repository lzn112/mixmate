"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Menu,
  X,
  Martini,
  GlassWater,
  Heart,
  Settings,
  Sparkles,
  Home,
} from "lucide-react";

const navItems = [
  { href: "/", label: "首页", icon: Home },
  { href: "/cocktails", label: "配方库", icon: Martini },
  { href: "/recommend", label: "智能推荐", icon: Sparkles },
  { href: "/my-bar", label: "我的酒柜", icon: GlassWater },
  { href: "/favorites", label: "收藏", icon: Heart },
  { href: "/admin", label: "管理", icon: Settings },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-[#2a2a2a] bg-[#0f0f0f]/95 backdrop-blur supports-[backdrop-filter]:bg-[#0f0f0f]/80">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-[#d4a24e]">
          <Martini className="h-6 w-6" />
          <span className="hidden sm:inline">MixMate</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-[#1a1a1a] hover:text-[#d4a24e]",
                pathname === item.href
                  ? "bg-[#1a1a1a] text-[#d4a24e]"
                  : "text-[#9ca3af]"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-md p-2 text-[#9ca3af] hover:bg-[#1a1a1a] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <div className="border-t border-[#2a2a2a] bg-[#0f0f0f] px-4 pb-4 md:hidden">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors",
                pathname === item.href
                  ? "bg-[#1a1a1a] text-[#d4a24e]"
                  : "text-[#9ca3af] hover:bg-[#1a1a1a]"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
