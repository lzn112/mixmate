/**
 * 将数据库中的鸡尾酒图片 URL 从 TheCocktailDB 切换为本地 webp 图片
 * 用法: npx tsx scripts/update-local-images.ts
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // 获取所有鸡尾酒
  const cocktails = await prisma.cocktail.findMany({
    select: { id: true, slug: true, imageUrl: true, nameZh: true },
  });

  let updated = 0;
  for (const c of cocktails) {
    const localUrl = `/images/cocktails/${c.slug}.webp`;
    if (c.imageUrl !== localUrl) {
      await prisma.cocktail.update({
        where: { id: c.id },
        data: { imageUrl: localUrl },
      });
      console.log(`✓ ${c.nameZh} → ${localUrl}`);
      updated++;
    } else {
      console.log(`- ${c.nameZh} (已是最新)`);
    }
  }

  console.log(`\n共更新 ${updated} 款鸡尾酒图片`);
}

main()
  .catch((e) => {
    console.error("更新失败:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
