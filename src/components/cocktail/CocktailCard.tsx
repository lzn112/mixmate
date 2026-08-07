import Link from "next/link";
import { Clock, Gauge } from "lucide-react";
import { cn } from "@/lib/utils";

interface CocktailCardProps {
  slug: string;
  nameZh: string;
  nameEn: string;
  imageUrl: string | null;
  difficulty: string;
  estimatedAbv: number | null;
  glassType: string;
  tags: { tasteTag: { nameZh: string; slug: string } }[];
  matchRate?: number;
  canMake?: boolean;
}

const difficultyLabel: Record<string, string> = {
  EASY: "简单",
  MEDIUM: "中等",
  HARD: "困难",
};

export function CocktailCard({
  slug,
  nameZh,
  nameEn,
  imageUrl,
  difficulty,
  estimatedAbv,
  glassType,
  tags,
  matchRate,
  canMake,
}: CocktailCardProps) {
  return (
    <Link
      href={`/cocktails/${slug}`}
      className="group block rounded-xl border border-[#2a2a2a] bg-[#1a1a1a] transition-all hover:border-[#d4a24e]/50 hover:shadow-lg hover:shadow-[#d4a24e]/5"
    >
      <div className="aspect-[4/3] overflow-hidden rounded-t-xl bg-[#242424]">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={nameZh}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <div className="text-center">
              <div className="text-4xl">🍸</div>
              <p className="mt-2 text-sm text-[#6b7280]">{glassType}</p>
            </div>
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="mb-2 flex items-start justify-between">
          <div>
            <h3 className="text-lg font-bold text-[#f5f5f5]">{nameZh}</h3>
            <p className="text-xs text-[#6b7280]">{nameEn}</p>
          </div>
          {canMake !== undefined && (
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-xs font-medium",
                canMake
                  ? "bg-[#22c55e]/20 text-[#22c55e]"
                  : "bg-[#ef4444]/20 text-[#ef4444]"
              )}
            >
              {canMake ? "可制作" : "缺材料"}
            </span>
          )}
        </div>

        <div className="mb-2 flex items-center gap-3 text-xs text-[#9ca3af]">
          <span className="flex items-center gap-1">
            <Gauge className="h-3 w-3" />
            {estimatedAbv != null ? `${estimatedAbv}%` : "N/A"}
          </span>
          <span>{difficultyLabel[difficulty] ?? difficulty}</span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {glassType}
          </span>
        </div>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {tags.slice(0, 3).map((t) => (
              <span
                key={t.tasteTag.slug}
                className="rounded-full bg-[#d4a24e]/15 px-2 py-0.5 text-xs text-[#d4a24e]"
              >
                {t.tasteTag.nameZh}
              </span>
            ))}
          </div>
        )}

        {matchRate !== undefined && (
          <div className="mt-3">
            <div className="mb-1 flex justify-between text-xs text-[#9ca3af]">
              <span>材料匹配</span>
              <span>{matchRate}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[#2a2a2a]">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  matchRate >= 80
                    ? "bg-[#22c55e]"
                    : matchRate >= 50
                      ? "bg-[#f59e0b]"
                      : "bg-[#ef4444]"
                )}
                style={{ width: `${matchRate}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}
