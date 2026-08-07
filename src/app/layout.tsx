import type { Metadata } from "next";
import "./globals.css";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "MixMate 智能调酒助手",
  description: "输入你已有的材料，发现今天能调制的鸡尾酒",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className={cn("min-h-screen bg-[#0f0f0f] text-[#f5f5f5] antialiased")}>
        {children}
      </body>
    </html>
  );
}
