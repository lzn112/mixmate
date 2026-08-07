/**
 * 从 TheCocktailDB API 批量更新鸡尾酒图片
 * 用法: npx tsx scripts/update-images.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// 已确认的 TheCocktailDB 图片 URL 映射 (slug -> imageUrl)
const imageMap: Record<string, string> = {
  "gin-tonic": "https://www.thecocktaildb.com/images/media/drink/k0508k1668422436.jpg",
  "mojito": "https://www.thecocktaildb.com/images/media/drink/metwgh1606770327.jpg",
  "margarita": "https://www.thecocktaildb.com/images/media/drink/5noda61589575158.jpg",
  "negroni": "https://www.thecocktaildb.com/images/media/drink/qgdu971561574065.jpg",
  "old-fashioned": "https://www.thecocktaildb.com/images/media/drink/vrwquq1478252802.jpg",
  "manhattan": "https://www.thecocktaildb.com/images/media/drink/yk70e31606771240.jpg",
  "whiskey-sour": "https://www.thecocktaildb.com/images/media/drink/hbkfsh1589574990.jpg",
  "gin-sour": "https://www.thecocktaildb.com/images/media/drink/nly5xz1589574925.jpg",
  "long-island-iced-tea": "https://www.thecocktaildb.com/images/media/drink/wx7hsg1504370510.jpg",
  "screwdriver": "https://www.thecocktaildb.com/images/media/drink/8xnyke1504352207.jpg",
  "cuba-libre": "https://www.thecocktaildb.com/images/media/drink/wmkbfj1606853905.jpg",
  "moscow-mule": "https://www.thecocktaildb.com/images/media/drink/3pylqc1504370988.jpg",
  "tom-collins": "https://www.thecocktaildb.com/images/media/drink/7cll921606854636.jpg",
  "dry-martini": "https://www.thecocktaildb.com/images/media/drink/6ck9yi1589574317.jpg",
  "espresso-martini": "https://www.thecocktaildb.com/images/media/drink/n0sx531504372951.jpg",
  "white-russian": "https://www.thecocktaildb.com/images/media/drink/vsrupw1472405732.jpg",
  "black-russian": "https://www.thecocktaildb.com/images/media/drink/2k5gbb1504367689.jpg",
  "tequila-sunrise": "https://www.thecocktaildb.com/images/media/drink/quqyqp1480879103.jpg",
  "daiquiri": "https://www.thecocktaildb.com/images/media/drink/mrz9091589574515.jpg",
  "mai-tai": "https://www.thecocktaildb.com/images/media/drink/twyrrp1439907470.jpg",
  "singapore-sling": "https://www.thecocktaildb.com/images/media/drink/7dozeg1582578095.jpg",
  "sea-breeze": "https://www.thecocktaildb.com/images/media/drink/7rfuks1504371562.jpg",
  "sex-on-the-beach": "https://www.thecocktaildb.com/images/media/drink/fi67641668420787.jpg",
  "blue-hawaii": "https://www.thecocktaildb.com/images/media/drink/m5n3s71504351613.jpg",
  "godfather": "https://www.thecocktaildb.com/images/media/drink/t76eef1589574478.jpg",
  "sidecar": "https://www.thecocktaildb.com/images/media/drink/x72sik1606854964.jpg",
  "french-75": "https://www.thecocktaildb.com/images/media/drink/hrxfbl1606773109.jpg",
  "absinthe-spritz": "https://www.thecocktaildb.com/images/media/drink/uxxtrt1472667197.jpg",
  "aperol-spritz": "https://www.thecocktaildb.com/images/media/drink/iloasq1587661955.jpg",
  "virgin-mojito": "https://www.thecocktaildb.com/images/media/drink/zw2w271585994752.jpg",
  "bloody-mary": "https://www.thecocktaildb.com/images/media/drink/t6caa21582485702.jpg",
  "cosmopolitan": "https://www.thecocktaildb.com/images/media/drink/kpsajh1504368362.jpg",
};

async function main() {
  console.log("开始更新鸡尾酒图片...");
  let updated = 0;

  for (const [slug, imageUrl] of Object.entries(imageMap)) {
    try {
      await prisma.cocktail.updateMany({
        where: { slug },
        data: { imageUrl },
      });
      updated++;
      console.log(`  ✓ ${slug} -> ${imageUrl}`);
    } catch (err) {
      console.log(`  ✗ ${slug} 更新失败:`, (err as Error).message);
    }
  }

  console.log(`\n完成! 更新了 ${updated}/${Object.keys(imageMap).length} 款鸡尾酒的图片`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
