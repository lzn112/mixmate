import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\u4e00-\u9fff]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}

export function parseDifficulty(difficulty: string): string {
  const map: Record<string, string> = {
    EASY: "简单",
    MEDIUM: "中等",
    HARD: "困难",
  };
  return map[difficulty] ?? difficulty;
}

export function parseMethod(method: string): string {
  const map: Record<string, string> = {
    SHAKE: "摇和法",
    STIR: "搅拌法",
    BUILD: "直调法",
    BLEND: "搅拌机法",
    MUDDLE: "捣碎法",
    LAYER: "分层法",
  };
  return map[method] ?? method;
}
