import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// 鸡尾酒图片 - 本地 webp 图片 (public/images/cocktails/)
// 路径规则: /images/cocktails/{slug}.webp
const IMAGE_URLS: Record<string, string> = {
  "gin-tonic": "/images/cocktails/gin-tonic.webp",
  "mojito": "/images/cocktails/mojito.webp",
  "margarita": "/images/cocktails/margarita.webp",
  "negroni": "/images/cocktails/negroni.webp",
  "old-fashioned": "/images/cocktails/old-fashioned.webp",
  "manhattan": "/images/cocktails/manhattan.webp",
  "whiskey-sour": "/images/cocktails/whiskey-sour.webp",
  "gin-sour": "/images/cocktails/gin-sour.webp",
  "long-island-iced-tea": "/images/cocktails/long-island-iced-tea.webp",
  "screwdriver": "/images/cocktails/screwdriver.webp",
  "cuba-libre": "/images/cocktails/cuba-libre.webp",
  "moscow-mule": "/images/cocktails/moscow-mule.webp",
  "tom-collins": "/images/cocktails/tom-collins.webp",
  "dry-martini": "/images/cocktails/dry-martini.webp",
  "espresso-martini": "/images/cocktails/espresso-martini.webp",
  "white-russian": "/images/cocktails/white-russian.webp",
  "black-russian": "/images/cocktails/black-russian.webp",
  "tequila-sunrise": "/images/cocktails/tequila-sunrise.webp",
  "daiquiri": "/images/cocktails/daiquiri.webp",
  "mai-tai": "/images/cocktails/mai-tai.webp",
  "singapore-sling": "/images/cocktails/singapore-sling.webp",
  "sea-breeze": "/images/cocktails/sea-breeze.webp",
  "sex-on-the-beach": "/images/cocktails/sex-on-the-beach.webp",
  "blue-hawaii": "/images/cocktails/blue-hawaii.webp",
  "godfather": "/images/cocktails/godfather.webp",
  "sidecar": "/images/cocktails/sidecar.webp",
  "french-75": "/images/cocktails/french-75.webp",
  "absinthe-spritz": "/images/cocktails/absinthe-spritz.webp",
  "aperol-spritz": "/images/cocktails/aperol-spritz.webp",
  "virgin-mojito": "/images/cocktails/virgin-mojito.webp",
  "bloody-mary": "/images/cocktails/bloody-mary.webp",
  "cosmopolitan": "/images/cocktails/cosmopolitan.webp",
};

// 家庭常备材料
const PANTRY_STAPLES = new Set(["ice", "salt", "black-pepper"]);

// 缺少时不影响可制作判断的材料
const AFFECTS_AVAILABILITY_EXCEPTIONS = new Set(["ice", "salt", "black-pepper"]);

async function main() {
  console.log("开始导入种子数据...");

  // 0. 创建开发用户
  await prisma.user.upsert({
    where: { email: "dev@mixmate.local" },
    update: { nickname: "开发测试用户", role: "ADMIN" },
    create: {
      id: "dev-user-001",
      email: "dev@mixmate.local",
      nickname: "开发测试用户",
      role: "ADMIN",
    },
  });
  console.log("创建开发用户 dev-user-001 (ADMIN)");

  // 1. 口味标签
  const tags = [
    { slug: "sour", nameZh: "酸", nameEn: "Sour" },
    { slug: "sweet", nameZh: "甜", nameEn: "Sweet" },
    { slug: "bitter", nameZh: "苦", nameEn: "Bitter" },
    { slug: "refreshing", nameZh: "清爽", nameEn: "Refreshing" },
    { slug: "fruity", nameZh: "果香", nameEn: "Fruity" },
    { slug: "rich", nameZh: "浓郁", nameEn: "Rich" },
    { slug: "creamy", nameZh: "奶油感", nameEn: "Creamy" },
    { slug: "herbal", nameZh: "草本", nameEn: "Herbal" },
    { slug: "smoky", nameZh: "烟熏", nameEn: "Smoky" },
    { slug: "coffee", nameZh: "咖啡", nameEn: "Coffee" },
    { slug: "low-abv", nameZh: "低酒精", nameEn: "Low ABV" },
    { slug: "easy-drinking", nameZh: "易入口", nameEn: "Easy Drinking" },
    { slug: "spicy", nameZh: "辛辣", nameEn: "Spicy" },
  ];
  const tagMap: Record<string, string> = {};
  for (const t of tags) {
    const r = await prisma.tasteTag.upsert({ where: { slug: t.slug }, update: {}, create: t });
    tagMap[t.slug] = r.id;
  }
  console.log(`导入 ${tags.length} 个口味标签`);

  // 2. 工具
  const toolDefs = [
    { slug: "shaker", nameZh: "摇壶", nameEn: "Shaker" },
    { slug: "jigger", nameZh: "量酒器", nameEn: "Jigger" },
    { slug: "bar-spoon", nameZh: "吧勺", nameEn: "Bar Spoon" },
    { slug: "strainer", nameZh: "滤冰器", nameEn: "Strainer" },
    { slug: "muddler", nameZh: "捣棒", nameEn: "Muddler" },
    { slug: "blender", nameZh: "搅拌机", nameEn: "Blender" },
  ];
  const toolMap: Record<string, string> = {};
  for (const t of toolDefs) {
    const r = await prisma.tool.upsert({ where: { slug: t.slug }, update: {}, create: t });
    toolMap[t.slug] = r.id;
  }
  console.log(`导入 ${toolDefs.length} 个工具`);

  // 3. 原料
  const ings = [
    { slug: "gin", nameZh: "金酒", nameEn: "Gin", category: "BASE_SPIRIT", isAlcoholic: true, defaultAbv: 40, aliases: ["杜松子酒","琴酒"] },
    { slug: "vodka", nameZh: "伏特加", nameEn: "Vodka", category: "BASE_SPIRIT", isAlcoholic: true, defaultAbv: 40, aliases: [] },
    { slug: "white-rum", nameZh: "白朗姆酒", nameEn: "White Rum", category: "BASE_SPIRIT", isAlcoholic: true, defaultAbv: 40, aliases: ["朗姆酒"] },
    { slug: "dark-rum", nameZh: "深色朗姆酒", nameEn: "Dark Rum", category: "BASE_SPIRIT", isAlcoholic: true, defaultAbv: 40, aliases: ["黑朗姆"] },
    { slug: "whiskey", nameZh: "威士忌", nameEn: "Whiskey", category: "BASE_SPIRIT", isAlcoholic: true, defaultAbv: 40, aliases: ["波本"] },
    { slug: "tequila", nameZh: "龙舌兰", nameEn: "Tequila", category: "BASE_SPIRIT", isAlcoholic: true, defaultAbv: 40, aliases: [] },
    { slug: "brandy", nameZh: "白兰地", nameEn: "Brandy", category: "BASE_SPIRIT", isAlcoholic: true, defaultAbv: 40, aliases: ["干邑"] },
    { slug: "cointreau", nameZh: "君度", nameEn: "Cointreau", category: "LIQUEUR", isAlcoholic: true, defaultAbv: 40, aliases: ["橙皮利口酒"] },
    { slug: "coffee-liqueur", nameZh: "咖啡利口酒", nameEn: "Coffee Liqueur", category: "LIQUEUR", isAlcoholic: true, defaultAbv: 20, aliases: ["甘露咖啡"] },
    { slug: "campari", nameZh: "金巴利", nameEn: "Campari", category: "LIQUEUR", isAlcoholic: true, defaultAbv: 25, aliases: [] },
    { slug: "sweet-vermouth", nameZh: "甜味美思", nameEn: "Sweet Vermouth", category: "FORTIFIED_WINE", isAlcoholic: true, defaultAbv: 16, aliases: ["红味美思"] },
    { slug: "dry-vermouth", nameZh: "干味美思", nameEn: "Dry Vermouth", category: "FORTIFIED_WINE", isAlcoholic: true, defaultAbv: 18, aliases: ["白味美思"] },
    { slug: "baileys", nameZh: "百利甜", nameEn: "Baileys", category: "LIQUEUR", isAlcoholic: true, defaultAbv: 17, aliases: ["爱尔兰奶油"] },
    { slug: "triple-sec", nameZh: "橙皮利口酒", nameEn: "Triple Sec", category: "LIQUEUR", isAlcoholic: true, defaultAbv: 30, aliases: [] },
    { slug: "blue-curacao", nameZh: "蓝橙利口酒", nameEn: "Blue Curacao", category: "LIQUEUR", isAlcoholic: true, defaultAbv: 25, aliases: [] },
    { slug: "amaretto", nameZh: "杏仁利口酒", nameEn: "Amaretto", category: "LIQUEUR", isAlcoholic: true, defaultAbv: 28, aliases: [] },
    { slug: "peach-schnapps", nameZh: "桃子利口酒", nameEn: "Peach Schnapps", category: "LIQUEUR", isAlcoholic: true, defaultAbv: 20, aliases: [] },
    { slug: "coconut-rum", nameZh: "椰子朗姆酒", nameEn: "Coconut Rum", category: "LIQUEUR", isAlcoholic: true, defaultAbv: 21, aliases: ["马利宝"] },
    { slug: "cherry-liqueur", nameZh: "樱桃利口酒", nameEn: "Cherry Liqueur", category: "LIQUEUR", isAlcoholic: true, defaultAbv: 25, aliases: ["樱桃白兰地"] },
    { slug: "aperol", nameZh: "阿佩罗", nameEn: "Aperol", category: "LIQUEUR", isAlcoholic: true, defaultAbv: 11, aliases: [] },
    { slug: "absinthe", nameZh: "苦艾酒", nameEn: "Absinthe", category: "LIQUEUR", isAlcoholic: true, defaultAbv: 60, aliases: [] },
    { slug: "soda-water", nameZh: "苏打水", nameEn: "Soda Water", category: "SODA", isAlcoholic: false, defaultAbv: null, aliases: ["气泡水"] },
    { slug: "tonic-water", nameZh: "汤力水", nameEn: "Tonic Water", category: "SODA", isAlcoholic: false, defaultAbv: null, aliases: [] },
    { slug: "cola", nameZh: "可乐", nameEn: "Cola", category: "SODA", isAlcoholic: false, defaultAbv: null, aliases: ["可口可乐"] },
    { slug: "sprite", nameZh: "雪碧", nameEn: "Sprite", category: "SODA", isAlcoholic: false, defaultAbv: null, aliases: ["柠檬汽水"] },
    { slug: "ginger-beer", nameZh: "姜汁啤酒", nameEn: "Ginger Beer", category: "SODA", isAlcoholic: false, defaultAbv: null, aliases: [] },
    { slug: "orange-juice", nameZh: "橙汁", nameEn: "Orange Juice", category: "JUICE", isAlcoholic: false, defaultAbv: null, aliases: [] },
    { slug: "pineapple-juice", nameZh: "菠萝汁", nameEn: "Pineapple Juice", category: "JUICE", isAlcoholic: false, defaultAbv: null, aliases: [] },
    { slug: "lemon-juice", nameZh: "柠檬汁", nameEn: "Lemon Juice", category: "JUICE", isAlcoholic: false, defaultAbv: null, aliases: [] },
    { slug: "lime-juice", nameZh: "青柠汁", nameEn: "Lime Juice", category: "JUICE", isAlcoholic: false, defaultAbv: null, aliases: [] },
    { slug: "cranberry-juice", nameZh: "蔓越莓汁", nameEn: "Cranberry Juice", category: "JUICE", isAlcoholic: false, defaultAbv: null, aliases: [] },
    { slug: "grapefruit-juice", nameZh: "西柚汁", nameEn: "Grapefruit Juice", category: "JUICE", isAlcoholic: false, defaultAbv: null, aliases: [] },
    { slug: "tomato-juice", nameZh: "番茄汁", nameEn: "Tomato Juice", category: "JUICE", isAlcoholic: false, defaultAbv: null, aliases: [] },
    { slug: "sugar-syrup", nameZh: "糖浆", nameEn: "Simple Syrup", category: "SYRUP", isAlcoholic: false, defaultAbv: null, aliases: ["单糖浆"] },
    { slug: "honey", nameZh: "蜂蜜", nameEn: "Honey", category: "SYRUP", isAlcoholic: false, defaultAbv: null, aliases: [] },
    { slug: "grenadine", nameZh: "红石榴糖浆", nameEn: "Grenadine", category: "SYRUP", isAlcoholic: false, defaultAbv: null, aliases: [] },
    { slug: "milk", nameZh: "牛奶", nameEn: "Milk", category: "DAIRY", isAlcoholic: false, defaultAbv: null, aliases: [] },
    { slug: "heavy-cream", nameZh: "淡奶油", nameEn: "Heavy Cream", category: "DAIRY", isAlcoholic: false, defaultAbv: null, aliases: ["鲜奶油"] },
    { slug: "coffee", nameZh: "咖啡", nameEn: "Coffee", category: "OTHER", isAlcoholic: false, defaultAbv: null, aliases: ["浓缩咖啡"] },
    { slug: "egg-white", nameZh: "蛋清", nameEn: "Egg White", category: "OTHER", isAlcoholic: false, defaultAbv: null, aliases: [] },
    { slug: "mint", nameZh: "薄荷", nameEn: "Mint", category: "HERB", isAlcoholic: false, defaultAbv: null, aliases: ["薄荷叶"] },
    { slug: "ice", nameZh: "冰块", nameEn: "Ice", category: "OTHER", isAlcoholic: false, defaultAbv: null, aliases: ["冰"] },
    { slug: "angostura-bitters", nameZh: "安格斯特拉苦精", nameEn: "Angostura Bitters", category: "BITTERS", isAlcoholic: true, defaultAbv: 44.7, aliases: ["苦精"] },
    { slug: "orange-bitters", nameZh: "橙味苦精", nameEn: "Orange Bitters", category: "BITTERS", isAlcoholic: true, defaultAbv: 40, aliases: [] },
    { slug: "lime", nameZh: "青柠", nameEn: "Lime", category: "FRUIT", isAlcoholic: false, defaultAbv: null, aliases: [] },
    { slug: "lemon", nameZh: "柠檬", nameEn: "Lemon", category: "FRUIT", isAlcoholic: false, defaultAbv: null, aliases: [] },
    { slug: "orange", nameZh: "橙子", nameEn: "Orange", category: "FRUIT", isAlcoholic: false, defaultAbv: null, aliases: [] },
    { slug: "cherry", nameZh: "樱桃", nameEn: "Cherry", category: "GARNISH", isAlcoholic: false, defaultAbv: null, aliases: ["马拉斯奇诺樱桃"] },
    { slug: "olive", nameZh: "橄榄", nameEn: "Olive", category: "GARNISH", isAlcoholic: false, defaultAbv: null, aliases: [] },
    { slug: "salt", nameZh: "盐", nameEn: "Salt", category: "OTHER", isAlcoholic: false, defaultAbv: null, aliases: [] },
    { slug: "black-pepper", nameZh: "黑胡椒", nameEn: "Black Pepper", category: "SPICE", isAlcoholic: false, defaultAbv: null, aliases: [] },
    { slug: "prosecco", nameZh: "普洛赛克起泡酒", nameEn: "Prosecco", category: "WINE", isAlcoholic: true, defaultAbv: 11, aliases: ["起泡酒"] },
    { slug: "champagne", nameZh: "香槟", nameEn: "Champagne", category: "WINE", isAlcoholic: true, defaultAbv: 12, aliases: [] },
  ];
  const ingMap: Record<string, string> = {};
  for (const ing of ings) {
    const isPantryStaple = PANTRY_STAPLES.has(ing.slug);
    const affectsAvailability = !AFFECTS_AVAILABILITY_EXCEPTIONS.has(ing.slug);
    const r = await prisma.ingredient.upsert({
      where: { slug: ing.slug },
      update: { isPantryStaple, affectsAvailability },
      create: {
        ...ing,
        aliases: JSON.stringify(ing.aliases),
        isPantryStaple,
        affectsAvailability,
      },
    });
    ingMap[ing.slug] = r.id;
  }
  console.log(`导入 ${ings.length} 种原料`);

  // 4. 替代关系
  const subs = [
    { s: "cointreau", t: "triple-sec", ratio: 1, score: 95, note: "橙皮利口酒可互相替代" },
    { s: "triple-sec", t: "cointreau", ratio: 1, score: 95, note: "橙皮利口酒可互相替代" },
    { s: "lemon-juice", t: "lime-juice", ratio: 1, score: 80, note: "柠檬汁和青柠汁可互相替代" },
    { s: "lime-juice", t: "lemon-juice", ratio: 1, score: 80, note: "青柠汁和柠檬汁可互相替代" },
    { s: "soda-water", t: "sprite", ratio: 1, score: 60, note: "雪碧可替代苏打水" },
    { s: "tonic-water", t: "soda-water", ratio: 1, score: 50, note: "苏打水可替代汤力水" },
    { s: "sugar-syrup", t: "honey", ratio: 0.75, score: 75, note: "蜂蜜可替代糖浆" },
    { s: "honey", t: "sugar-syrup", ratio: 1.33, score: 75, note: "糖浆可替代蜂蜜" },
    { s: "white-rum", t: "vodka", ratio: 1, score: 70, note: "伏特加可替代白朗姆" },
    { s: "gin", t: "vodka", ratio: 1, score: 60, note: "伏特加可替代金酒" },
    { s: "whiskey", t: "brandy", ratio: 1, score: 65, note: "白兰地可替代威士忌" },
    { s: "prosecco", t: "champagne", ratio: 1, score: 90, note: "香槟和普洛赛克可互相替代" },
    { s: "champagne", t: "prosecco", ratio: 1, score: 90, note: "普洛赛克可替代香槟" },
    { s: "coffee-liqueur", t: "coffee", ratio: 2, score: 50, note: "浓缩咖啡可替代咖啡利口酒" },
    { s: "cranberry-juice", t: "pineapple-juice", ratio: 1, score: 50, note: "菠萝汁可替代蔓越莓汁" },
  ];
  for (const sub of subs) {
    if (ingMap[sub.s] && ingMap[sub.t]) {
      await prisma.ingredientSubstitution.upsert({
        where: { sourceIngredientId_substituteIngredientId: { sourceIngredientId: ingMap[sub.s], substituteIngredientId: ingMap[sub.t] } },
        update: {},
        create: { sourceIngredientId: ingMap[sub.s], substituteIngredientId: ingMap[sub.t], ratio: sub.ratio, score: sub.score, note: sub.note },
      });
    }
  }
  console.log(`导入 ${subs.length} 条替代关系`);

  // 5. 鸡尾酒配方
  const cocktails = [
    { slug: "gin-tonic", nameZh: "金汤力", nameEn: "Gin & Tonic", description: "最经典的清爽鸡尾酒，金酒与汤力水的完美融合，清新微苦。", history: "起源于19世纪英国殖民印度时期，英军为预防疟疾用金酒掩盖奎宁苦味而诞生。", instructions: ["在高球杯中加入足量冰块。","倒入45ml金酒。","沿杯壁缓慢倒入120ml汤力水。","用吧勺轻轻搅拌1-2圈。","取青柠角挤压后放入杯中装饰。"], difficulty: "EASY", method: "BUILD", glassType: "高球杯", prepTimeMinutes: 2, estimatedAbv: 8.7, isFeatured: true, ings: [{ s: "gin", a: 45, u: "ml", o: 1 },{ s: "tonic-water", a: 120, u: "ml", o: 2 },{ s: "lime", a: 1, u: "角", g: true, o: 3 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["refreshing","bitter","herbal","easy-drinking"], tools: ["jigger","bar-spoon"] },
    { slug: "mojito", nameZh: "莫吉托", nameEn: "Mojito", description: "古巴经典鸡尾酒，薄荷清新搭配青柠和朗姆酒，夏日消暑最佳选择。", history: "诞生于古巴哈瓦那，海明威最爱的鸡尾酒之一。", instructions: ["在直筒杯中加入薄荷叶和糖浆。","用捣棒轻轻捣压薄荷叶释放香气。","倒入青柠汁。","加入白朗姆酒轻轻搅拌。","加满碎冰。","倒入苏打水至满杯。","用薄荷枝和青柠片装饰。"], difficulty: "EASY", method: "MUDDLE", glassType: "直筒杯（柯林斯杯）", prepTimeMinutes: 5, estimatedAbv: 10.3, isFeatured: true, ings: [{ s: "white-rum", a: 45, u: "ml", o: 1 },{ s: "lime-juice", a: 20, u: "ml", o: 2 },{ s: "sugar-syrup", a: 15, u: "ml", o: 3 },{ s: "mint", a: 8, u: "片", o: 4 },{ s: "soda-water", a: 60, u: "ml", o: 5 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["refreshing","sweet","sour","herbal","easy-drinking","fruity"], tools: ["muddler","jigger","bar-spoon"] },
    { slug: "margarita", nameZh: "玛格丽特", nameEn: "Margarita", description: "世界上最有名的龙舌兰鸡尾酒，酸甜平衡，盐边增添独特风味。", history: "1948年由德克萨斯州社交名流Margarita Simes创造。", instructions: ["用青柠角润湿杯口边缘。","将杯口倒扣在盐盘上制作盐边。","在摇壶中加入龙舌兰、君度、青柠汁。","加冰后用力摇晃15秒。","滤入玛格丽特杯中。","用青柠片装饰。"], difficulty: "MEDIUM", method: "SHAKE", glassType: "玛格丽特杯", prepTimeMinutes: 5, estimatedAbv: 18.7, isFeatured: true, ings: [{ s: "tequila", a: 45, u: "ml", o: 1 },{ s: "cointreau", a: 22, u: "ml", o: 2 },{ s: "lime-juice", a: 22, u: "ml", o: 3 },{ s: "salt", a: 0, u: "适量", opt: true, o: 4 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["sour","sweet","refreshing","fruity"], tools: ["shaker","jigger","strainer"] },
    { slug: "negroni", nameZh: "内格罗尼", nameEn: "Negroni", description: "意大利经典开胃鸡尾酒，金酒、金巴利和甜味美思的完美平衡，苦甜交织。", history: "1919年意大利佛罗伦萨Negroni伯爵要求将美式咖啡中的苏打水换成金酒而诞生。", instructions: ["在古典杯中加入大冰块。","倒入金酒、金巴利和甜味美思。","用吧勺搅拌约30秒。","用橙皮或橙片装饰。"], difficulty: "EASY", method: "STIR", glassType: "古典杯", prepTimeMinutes: 3, estimatedAbv: 22.1, ings: [{ s: "gin", a: 30, u: "ml", o: 1 },{ s: "campari", a: 30, u: "ml", o: 2 },{ s: "sweet-vermouth", a: 30, u: "ml", o: 3 },{ s: "orange", a: 1, u: "片", g: true, o: 4 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["bitter","sweet","herbal","rich"], tools: ["jigger","bar-spoon"] },
    { slug: "old-fashioned", nameZh: "古典鸡尾酒", nameEn: "Old Fashioned", description: "鸡尾酒鼻祖之一，简单纯粹，突出威士忌风味。", history: "最早的鸡尾酒定义之一，可追溯到19世纪初。", instructions: ["在古典杯中放入方糖。","滴入3-4滴苦精。","加少许苏打水，用捣棒溶解糖。","加入大冰块。","倒入威士忌轻轻搅拌。","用橙皮扭花和樱桃装饰。"], difficulty: "EASY", method: "STIR", glassType: "古典杯", prepTimeMinutes: 3, estimatedAbv: 30.2, ings: [{ s: "whiskey", a: 60, u: "ml", o: 1 },{ s: "sugar-syrup", a: 5, u: "ml", o: 2 },{ s: "angostura-bitters", a: 1, u: "ml", o: 3 },{ s: "soda-water", a: 5, u: "ml", opt: true, o: 4 },{ s: "orange", a: 1, u: "片", g: true, o: 5 },{ s: "cherry", a: 1, u: "颗", g: true, o: 6 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["rich","bitter","smoky","sweet"], tools: ["muddler","bar-spoon","jigger"] },
    { slug: "manhattan", nameZh: "曼哈顿", nameEn: "Manhattan", description: "威士忌与甜味美思的经典组合，醇厚优雅，被誉为鸡尾酒之王。", history: "据传1874年由纽约曼哈顿俱乐部为丘吉尔母亲所创。", instructions: ["在调酒杯中加入冰块。","倒入威士忌、甜味美思。","滴入苦精。","用吧勺搅拌30秒。","滤入冰过的鸡尾酒杯。","用樱桃装饰。"], difficulty: "MEDIUM", method: "STIR", glassType: "鸡尾酒杯（马天尼杯）", prepTimeMinutes: 4, estimatedAbv: 26.7, ings: [{ s: "whiskey", a: 50, u: "ml", o: 1 },{ s: "sweet-vermouth", a: 20, u: "ml", o: 2 },{ s: "angostura-bitters", a: 1, u: "ml", o: 3 },{ s: "cherry", a: 1, u: "颗", g: true, o: 4 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["rich","sweet","herbal"], tools: ["bar-spoon","strainer","jigger"] },
    { slug: "whiskey-sour", nameZh: "威士忌酸", nameEn: "Whiskey Sour", description: "酸甜平衡的经典鸡尾酒，威士忌醇厚与柠檬清新完美结合。", instructions: ["在摇壶中加入威士忌、柠檬汁、糖浆。","可选加蛋清获得绵密口感。","先不加冰干摇10秒（如加蛋清）。","加冰后再摇15秒。","滤入加冰的古典杯中。","用柠檬片和樱桃装饰。"], difficulty: "MEDIUM", method: "SHAKE", glassType: "古典杯", prepTimeMinutes: 5, estimatedAbv: 14.3, ings: [{ s: "whiskey", a: 45, u: "ml", o: 1 },{ s: "lemon-juice", a: 22, u: "ml", o: 2 },{ s: "sugar-syrup", a: 15, u: "ml", o: 3 },{ s: "egg-white", a: 15, u: "ml", opt: true, o: 4 },{ s: "lemon", a: 1, u: "片", g: true, o: 5 },{ s: "cherry", a: 1, u: "颗", g: true, o: 6 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["sour","sweet","rich","creamy"], tools: ["shaker","jigger","strainer"] },
    { slug: "gin-sour", nameZh: "金酒酸", nameEn: "Gin Sour", description: "金酒版的酸类鸡尾酒，金酒草本香气与柠檬酸甜相得益彰。", instructions: ["在摇壶中加入金酒、柠檬汁、糖浆。","加冰后用力摇晃15秒。","滤入加冰的古典杯中。","用柠檬片装饰。"], difficulty: "EASY", method: "SHAKE", glassType: "古典杯", prepTimeMinutes: 4, estimatedAbv: 15.1, ings: [{ s: "gin", a: 45, u: "ml", o: 1 },{ s: "lemon-juice", a: 22, u: "ml", o: 2 },{ s: "sugar-syrup", a: 15, u: "ml", o: 3 },{ s: "lemon", a: 1, u: "片", g: true, o: 4 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["sour","sweet","herbal","refreshing"], tools: ["shaker","jigger","strainer"] },
    { slug: "long-island-iced-tea", nameZh: "长岛冰茶", nameEn: "Long Island Iced Tea", description: "外表像冰红茶，实际含五种烈酒，甜美强劲。", history: "1972年由纽约长岛调酒师Robert Butt创造。", instructions: ["在高球杯中加冰。","依次倒入五种烈酒和君度。","加入柠檬汁和糖浆。","加入可乐至满杯。","轻轻搅拌。","用柠檬片装饰。"], difficulty: "MEDIUM", method: "BUILD", glassType: "高球杯", prepTimeMinutes: 3, estimatedAbv: 15.8, ings: [{ s: "vodka", a: 15, u: "ml", o: 1 },{ s: "gin", a: 15, u: "ml", o: 2 },{ s: "white-rum", a: 15, u: "ml", o: 3 },{ s: "tequila", a: 15, u: "ml", o: 4 },{ s: "cointreau", a: 15, u: "ml", o: 5 },{ s: "lemon-juice", a: 22, u: "ml", o: 6 },{ s: "sugar-syrup", a: 15, u: "ml", o: 7 },{ s: "cola", a: 45, u: "ml", o: 8 },{ s: "lemon", a: 1, u: "片", g: true, o: 9 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["sweet","rich","fruity"], tools: ["jigger","bar-spoon"] },
    { slug: "screwdriver", nameZh: "螺丝刀", nameEn: "Screwdriver", description: "最简单的鸡尾酒之一，伏特加与橙汁经典组合，清爽易饮。", history: "20世纪初美国石油工人用螺丝刀搅拌伏特加和橙汁得名。", instructions: ["在高球杯中加入冰块。","倒入伏特加。","加入橙汁至满杯。","轻轻搅拌。","用橙片装饰。"], difficulty: "EASY", method: "BUILD", glassType: "高球杯", prepTimeMinutes: 2, estimatedAbv: 8.3, ings: [{ s: "vodka", a: 45, u: "ml", o: 1 },{ s: "orange-juice", a: 120, u: "ml", o: 2 },{ s: "orange", a: 1, u: "片", g: true, o: 3 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["sweet","fruity","easy-drinking","refreshing"], tools: ["jigger"] },
    { slug: "cuba-libre", nameZh: "自由古巴", nameEn: "Cuba Libre", description: "朗姆酒与可乐的经典搭配，加入青柠增添清新，简单好喝。", history: "1900年古巴独立后美军士兵将可乐与朗姆酒混合庆祝自由古巴。", instructions: ["在高球杯中加冰。","挤压青柠角放入杯中。","倒入白朗姆酒。","加入可乐至满杯。","轻轻搅拌。","用青柠角装饰。"], difficulty: "EASY", method: "BUILD", glassType: "高球杯", prepTimeMinutes: 2, estimatedAbv: 7.5, ings: [{ s: "white-rum", a: 45, u: "ml", o: 1 },{ s: "lime", a: 1, u: "角", o: 2 },{ s: "cola", a: 120, u: "ml", o: 3 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["sweet","refreshing","easy-drinking","fruity"], tools: ["jigger"] },
    { slug: "moscow-mule", nameZh: "莫斯科骡子", nameEn: "Moscow Mule", description: "伏特加、姜汁啤酒和青柠的完美组合，辛辣清爽，传统用铜杯盛装。", history: "1941年由三位企业家在洛杉矶创造。", instructions: ["在铜杯中加入冰块。","倒入伏特加。","挤入青柠汁。","加入姜汁啤酒至满杯。","轻轻搅拌。","用青柠片和薄荷装饰。"], difficulty: "EASY", method: "BUILD", glassType: "铜杯（或高球杯）", prepTimeMinutes: 3, estimatedAbv: 8.4, isFeatured: true, ings: [{ s: "vodka", a: 45, u: "ml", o: 1 },{ s: "lime-juice", a: 10, u: "ml", o: 2 },{ s: "ginger-beer", a: 120, u: "ml", o: 3 },{ s: "mint", a: 2, u: "枝", g: true, o: 4 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["refreshing","sweet","sour","spicy"], tools: ["jigger"] },
    { slug: "tom-collins", nameZh: "汤姆柯林斯", nameEn: "Tom Collins", description: "金酒、柠檬汁、糖浆和苏打水的经典组合，气泡清爽的老牌夏日鸡尾酒。", instructions: ["在直筒杯中加入冰块。","倒入金酒、柠檬汁和糖浆。","搅拌混合。","加入苏打水至满杯。","用柠檬片和樱桃装饰。"], difficulty: "EASY", method: "BUILD", glassType: "直筒杯（柯林斯杯）", prepTimeMinutes: 3, estimatedAbv: 9.5, ings: [{ s: "gin", a: 45, u: "ml", o: 1 },{ s: "lemon-juice", a: 22, u: "ml", o: 2 },{ s: "sugar-syrup", a: 15, u: "ml", o: 3 },{ s: "soda-water", a: 60, u: "ml", o: 4 },{ s: "lemon", a: 1, u: "片", g: true, o: 5 },{ s: "cherry", a: 1, u: "颗", g: true, o: 6 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["refreshing","sour","sweet","herbal","easy-drinking"], tools: ["jigger","bar-spoon"] },
    { slug: "dry-martini", nameZh: "干马天尼", nameEn: "Dry Martini", description: "鸡尾酒之王，金酒与干味美思的纯粹组合，简洁优雅。", instructions: ["将鸡尾酒杯预先冰镇。","在调酒杯中加入冰块。","倒入金酒和干味美思。","用吧勺搅拌约30秒。","滤入冰过的鸡尾酒杯。","用橄榄或柠檬皮扭花装饰。"], difficulty: "MEDIUM", method: "STIR", glassType: "鸡尾酒杯（马天尼杯）", prepTimeMinutes: 4, estimatedAbv: 31.4, ings: [{ s: "gin", a: 60, u: "ml", o: 1 },{ s: "dry-vermouth", a: 10, u: "ml", o: 2 },{ s: "orange-bitters", a: 1, u: "滴", opt: true, o: 3 },{ s: "olive", a: 1, u: "颗", g: true, o: 4 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["herbal","rich","bitter"], tools: ["bar-spoon","strainer","jigger"] },
    { slug: "espresso-martini", nameZh: "浓缩咖啡马天尼", nameEn: "Espresso Martini", description: "咖啡与伏特加的激情碰撞，提神又微醺，现代酒吧招牌鸡尾酒。", history: "1983年伦敦调酒师Dick Bradsell为一位模特所创。", instructions: ["在摇壶中加入伏特加、咖啡利口酒、浓缩咖啡和糖浆。","加冰后用力摇晃20秒。","滤入冰过的鸡尾酒杯。","表面应产生咖啡色泡沫。","用三颗咖啡豆装饰。"], difficulty: "MEDIUM", method: "SHAKE", glassType: "鸡尾酒杯（马天尼杯）", prepTimeMinutes: 5, estimatedAbv: 16.2, ings: [{ s: "vodka", a: 45, u: "ml", o: 1 },{ s: "coffee-liqueur", a: 22, u: "ml", o: 2 },{ s: "coffee", a: 30, u: "ml", o: 3 },{ s: "sugar-syrup", a: 10, u: "ml", opt: true, o: 4 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["coffee","rich","sweet","creamy"], tools: ["shaker","jigger","strainer"] },
    { slug: "white-russian", nameZh: "白俄罗斯", nameEn: "White Russian", description: "伏特加、咖啡利口酒和奶油的柔滑组合，甜美浓郁，餐后甜酒经典选择。", history: "黑俄罗斯变体，因电影《谋杀绿脚趾》深入人心。", instructions: ["在古典杯中加冰。","倒入伏特加和咖啡利口酒。","轻轻搅拌。","沿吧勺背缓慢倒入淡奶油使其漂浮上层。"], difficulty: "EASY", method: "BUILD", glassType: "古典杯", prepTimeMinutes: 3, estimatedAbv: 13.5, ings: [{ s: "vodka", a: 45, u: "ml", o: 1 },{ s: "coffee-liqueur", a: 22, u: "ml", o: 2 },{ s: "heavy-cream", a: 22, u: "ml", o: 3 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["creamy","sweet","coffee","rich"], tools: ["jigger","bar-spoon"] },
    { slug: "black-russian", nameZh: "黑俄罗斯", nameEn: "Black Russian", description: "伏特加与咖啡利口酒的简洁组合，浓郁甜美。", history: "1949年比利时调酒师Gustave Tops为美国驻卢森堡大使创造。", instructions: ["在古典杯中加冰。","倒入伏特加和咖啡利口酒。","轻轻搅拌。"], difficulty: "EASY", method: "BUILD", glassType: "古典杯", prepTimeMinutes: 2, estimatedAbv: 24.6, ings: [{ s: "vodka", a: 45, u: "ml", o: 1 },{ s: "coffee-liqueur", a: 22, u: "ml", o: 2 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["coffee","sweet","rich"], tools: ["jigger"] },
    { slug: "tequila-sunrise", nameZh: "龙舌兰日出", nameEn: "Tequila Sunrise", description: "美丽渐变色彩是标志，龙舌兰、橙汁和石榴糖浆营造日出般的视觉效果。", history: "1970年代在加州流行，因滚石乐队喜爱而声名大噪。", instructions: ["在高球杯中加冰。","倒入龙舌兰。","加入橙汁至接近满杯。","沿杯壁缓慢倒入红石榴糖浆让其沉底形成渐变。","不要搅拌。","用橙片和樱桃装饰。"], difficulty: "EASY", method: "BUILD", glassType: "高球杯", prepTimeMinutes: 3, estimatedAbv: 9.1, ings: [{ s: "tequila", a: 45, u: "ml", o: 1 },{ s: "orange-juice", a: 120, u: "ml", o: 2 },{ s: "grenadine", a: 10, u: "ml", o: 3 },{ s: "orange", a: 1, u: "片", g: true, o: 4 },{ s: "cherry", a: 1, u: "颗", g: true, o: 5 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["sweet","fruity","easy-drinking","refreshing"], tools: ["jigger"] },
    { slug: "daiquiri", nameZh: "黛绮丽", nameEn: "Daiquiri", description: "朗姆酒、青柠汁和糖的完美三角平衡，清爽简约的古典鸡尾酒。", history: "古巴工程师Jennings Cox于1898年创造。海明威是其著名爱好者。", instructions: ["在摇壶中加入白朗姆、青柠汁、糖浆。","加冰后用力摇晃15秒。","滤入冰过的鸡尾酒杯。","用青柠片装饰。"], difficulty: "EASY", method: "SHAKE", glassType: "鸡尾酒杯", prepTimeMinutes: 4, estimatedAbv: 18.2, ings: [{ s: "white-rum", a: 45, u: "ml", o: 1 },{ s: "lime-juice", a: 22, u: "ml", o: 2 },{ s: "sugar-syrup", a: 15, u: "ml", o: 3 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["sour","sweet","refreshing"], tools: ["shaker","jigger","strainer"] },
    { slug: "mai-tai", nameZh: "迈泰", nameEn: "Mai Tai", description: "波利尼西亚风格经典热带鸡尾酒，朗姆酒与多种果汁的丰富组合。", history: "1944年由Victor Bergeron创造，Mai Tai在大溪地语中意为好极了。", instructions: ["在摇壶中加入白朗姆、深色朗姆、君度、糖浆、青柠汁。","加碎冰后用力摇晃。","滤入加满碎冰的大杯中。","用薄荷枝、菠萝和青柠装饰。"], difficulty: "MEDIUM", method: "SHAKE", glassType: "大肚杯（Tiki杯）", prepTimeMinutes: 5, estimatedAbv: 17.4, ings: [{ s: "white-rum", a: 30, u: "ml", o: 1 },{ s: "dark-rum", a: 15, u: "ml", o: 2 },{ s: "cointreau", a: 15, u: "ml", o: 3 },{ s: "lime-juice", a: 22, u: "ml", o: 4 },{ s: "sugar-syrup", a: 10, u: "ml", o: 5 },{ s: "pineapple-juice", a: 30, u: "ml", opt: true, o: 6 },{ s: "mint", a: 2, u: "枝", g: true, o: 7 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["fruity","sweet","sour","rich"], tools: ["shaker","jigger","strainer"] },
    { slug: "singapore-sling", nameZh: "新加坡司令", nameEn: "Singapore Sling", description: "新加坡莱佛士酒店标志鸡尾酒，金酒与多种果汁的复杂组合。", history: "1915年由新加坡莱佛士酒店严崇文创造，原本专为女士设计。", instructions: ["在摇壶中加入金酒、樱桃利口酒、君度、青柠汁、菠萝汁。","加冰后用力摇晃。","滤入加冰的高球杯。","加入苏打水至满杯。","用菠萝片、樱桃和薄荷装饰。"], difficulty: "MEDIUM", method: "SHAKE", glassType: "高球杯（司令杯）", prepTimeMinutes: 5, estimatedAbv: 10.8, ings: [{ s: "gin", a: 30, u: "ml", o: 1 },{ s: "cherry-liqueur", a: 15, u: "ml", o: 2 },{ s: "cointreau", a: 7, u: "ml", o: 3 },{ s: "lime-juice", a: 15, u: "ml", o: 4 },{ s: "pineapple-juice", a: 60, u: "ml", o: 5 },{ s: "grenadine", a: 5, u: "ml", o: 6 },{ s: "soda-water", a: 30, u: "ml", o: 7 },{ s: "cherry", a: 1, u: "颗", g: true, o: 8 },{ s: "mint", a: 1, u: "枝", g: true, o: 9 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["fruity","sweet","refreshing","sour"], tools: ["shaker","jigger","strainer"] },
    { slug: "sea-breeze", nameZh: "海风", nameEn: "Sea Breeze", description: "伏特加、蔓越莓汁和西柚汁的清爽组合，微酸微甜，像海风一样清新。", instructions: ["在高球杯中加冰。","倒入伏特加。","加入蔓越莓汁和西柚汁。","轻轻搅拌。","用青柠角装饰。"], difficulty: "EASY", method: "BUILD", glassType: "高球杯", prepTimeMinutes: 2, estimatedAbv: 7.1, ings: [{ s: "vodka", a: 45, u: "ml", o: 1 },{ s: "cranberry-juice", a: 60, u: "ml", o: 2 },{ s: "grapefruit-juice", a: 45, u: "ml", o: 3 },{ s: "lime", a: 1, u: "角", g: true, o: 4 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["refreshing","sour","fruity","easy-drinking"], tools: ["jigger"] },
    { slug: "sex-on-the-beach", nameZh: "性感沙滩", nameEn: "Sex on the Beach", description: "伏特加、桃子利口酒、橙汁和蔓越莓的甜美融合，充满热带风情。", instructions: ["在高球杯中加冰。","倒入伏特加和桃子利口酒。","加入橙汁和蔓越莓汁。","轻轻搅拌。","用橙片装饰。"], difficulty: "EASY", method: "BUILD", glassType: "高球杯", prepTimeMinutes: 2, estimatedAbv: 8.2, ings: [{ s: "vodka", a: 30, u: "ml", o: 1 },{ s: "peach-schnapps", a: 30, u: "ml", o: 2 },{ s: "orange-juice", a: 60, u: "ml", o: 3 },{ s: "cranberry-juice", a: 30, u: "ml", o: 4 },{ s: "orange", a: 1, u: "片", g: true, o: 5 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["sweet","fruity","easy-drinking","refreshing"], tools: ["jigger"] },
    { slug: "blue-hawaii", nameZh: "蓝色夏威夷", nameEn: "Blue Hawaii", description: "鲜艳蓝色外观如夏威夷大海，朗姆酒、蓝橙利口酒与菠萝汁的热带风味。", history: "1957年由檀香山Kaiser Hawaiian Village酒店Harry Yee创造。", instructions: ["在搅拌机中加入所有原料和一杯碎冰。","搅拌至冰沙状。","倒入大肚杯中。","用菠萝片、樱桃和纸伞装饰。"], difficulty: "MEDIUM", method: "BLEND", glassType: "大肚杯（飓风杯）", prepTimeMinutes: 5, estimatedAbv: 6.8, ings: [{ s: "white-rum", a: 22, u: "ml", o: 1 },{ s: "vodka", a: 22, u: "ml", o: 2 },{ s: "blue-curacao", a: 15, u: "ml", o: 3 },{ s: "pineapple-juice", a: 90, u: "ml", o: 4 },{ s: "sugar-syrup", a: 15, u: "ml", o: 5 },{ s: "cherry", a: 1, u: "颗", g: true, o: 6 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["sweet","fruity","refreshing","easy-drinking"], tools: ["blender","jigger"] },
    { slug: "godfather", nameZh: "教父", nameEn: "Godfather", description: "苏格兰威士忌与杏仁利口酒的经典搭配，烟熏与杏仁甜香融合。", history: "因马龙·白兰度主演电影《教父》得名。", instructions: ["在古典杯中加入大冰块。","倒入威士忌和杏仁利口酒。","轻轻搅拌15秒。"], difficulty: "EASY", method: "STIR", glassType: "古典杯", prepTimeMinutes: 2, estimatedAbv: 31.8, ings: [{ s: "whiskey", a: 45, u: "ml", o: 1 },{ s: "amaretto", a: 22, u: "ml", o: 2 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["rich","sweet","smoky"], tools: ["jigger","bar-spoon"] },
    { slug: "sidecar", nameZh: "边车", nameEn: "Sidecar", description: "白兰地、橙皮利口酒和柠檬汁的经典三重奏，酸中带甜，回味悠长。", history: "1920年代巴黎Harry's New York Bar创造，以摩托车边车命名。", instructions: ["用柠檬角润湿杯口，蘸糖边。","在摇壶中加入白兰地、君度、柠檬汁。","加冰后用力摇晃15秒。","滤入冰过的鸡尾酒杯。","用柠檬皮扭花装饰。"], difficulty: "MEDIUM", method: "SHAKE", glassType: "鸡尾酒杯（马天尼杯）", prepTimeMinutes: 5, estimatedAbv: 21.4, ings: [{ s: "brandy", a: 45, u: "ml", o: 1 },{ s: "cointreau", a: 22, u: "ml", o: 2 },{ s: "lemon-juice", a: 22, u: "ml", o: 3 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["sour","sweet","fruity","rich"], tools: ["shaker","jigger","strainer"] },
    { slug: "french-75", nameZh: "法国75", nameEn: "French 75", description: "金酒、柠檬汁、糖浆和香槟的优雅组合，气泡轻盈，以法国75毫米炮命名。", history: "1915年巴黎Harry's New York Bar创造，形容其强劲效果如野战炮。", instructions: ["在摇壶中加入金酒、柠檬汁、糖浆。","加冰后摇晃15秒。","滤入香槟杯中。","倒入冰镇香槟至满杯。","用柠檬皮螺旋装饰。"], difficulty: "MEDIUM", method: "SHAKE", glassType: "香槟杯", prepTimeMinutes: 5, estimatedAbv: 14.5, ings: [{ s: "gin", a: 30, u: "ml", o: 1 },{ s: "lemon-juice", a: 15, u: "ml", o: 2 },{ s: "sugar-syrup", a: 10, u: "ml", o: 3 },{ s: "champagne", a: 60, u: "ml", o: 4 },{ s: "lemon", a: 1, u: "片", g: true, o: 5 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["refreshing","sour","sweet","herbal","fruity"], tools: ["shaker","jigger","strainer"] },
    { slug: "absinthe-spritz", nameZh: "苦艾酒喷雾", nameEn: "Absinthe Spritz", description: "苦艾酒与冰水的经典饮用方式，冰水缓慢滴入释放出复杂草本香气。", history: "19世纪末法国波西米亚文化重要组成部分，被称为绿色仙女。", instructions: ["在苦艾酒杯中倒入苦艾酒。","杯口放置方糖。","缓慢将冰水滴在方糖上让其融化滴入。","酒液呈现美丽乳白绿色。"], difficulty: "EASY", method: "BUILD", glassType: "苦艾酒杯", prepTimeMinutes: 5, estimatedAbv: 12, ings: [{ s: "absinthe", a: 30, u: "ml", o: 1 },{ s: "ice", a: 0, u: "适量（冰水）", o: 2 }], tags: ["herbal","bitter","rich"], tools: ["jigger"] },
    { slug: "aperol-spritz", nameZh: "阿佩罗橙光", nameEn: "Aperol Spritz", description: "意大利国民开胃酒，阿佩罗、普洛赛克和苏打水的完美融合，橙香四溢。", history: "源自意大利威尼托地区，是意式餐前酒文化的代表之作。", instructions: ["在葡萄酒杯中加入冰块。","倒入阿佩罗。","加入普洛赛克。","加入少许苏打水。","轻轻搅拌。","用橙片装饰。"], difficulty: "EASY", method: "BUILD", glassType: "葡萄酒杯", prepTimeMinutes: 2, estimatedAbv: 8.5, ings: [{ s: "aperol", a: 45, u: "ml", o: 1 },{ s: "prosecco", a: 60, u: "ml", o: 2 },{ s: "soda-water", a: 22, u: "ml", o: 3 },{ s: "orange", a: 1, u: "片", g: true, o: 4 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["refreshing","bitter","sweet","fruity","herbal","low-abv"], tools: ["jigger"] },
    { slug: "virgin-mojito", nameZh: "无酒精莫吉托", nameEn: "Virgin Mojito", description: "莫吉托的无酒精版本，保留薄荷和青柠的清新，适合不饮酒人士。", instructions: ["在直筒杯中加入薄荷叶和糖浆。","用捣棒轻轻捣压薄荷叶。","倒入青柠汁。","加满碎冰。","倒入苏打水至满杯。","用薄荷枝和青柠片装饰。"], difficulty: "EASY", method: "MUDDLE", glassType: "直筒杯（柯林斯杯）", prepTimeMinutes: 5, estimatedAbv: 0, ings: [{ s: "lime-juice", a: 20, u: "ml", o: 1 },{ s: "sugar-syrup", a: 15, u: "ml", o: 2 },{ s: "mint", a: 8, u: "片", o: 3 },{ s: "soda-water", a: 120, u: "ml", o: 4 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["refreshing","sweet","sour","herbal","easy-drinking","low-abv"], tools: ["muddler","jigger","bar-spoon"] },
    { slug: "bloody-mary", nameZh: "血腥玛丽", nameEn: "Bloody Mary", description: "伏特加与番茄汁的咸鲜组合，加入多种香料调味，早午餐经典选择。", history: "1921年巴黎Harry's New York Bar调酒师Fernand Petiot创造。", instructions: ["在高球杯中加冰。","倒入伏特加。","加入番茄汁。","加入柠檬汁、伍斯特酱、盐和黑胡椒。","用吧勺搅拌均匀。","用芹菜杆和柠檬角装饰。"], difficulty: "MEDIUM", method: "BUILD", glassType: "高球杯", prepTimeMinutes: 4, estimatedAbv: 9.2, ings: [{ s: "vodka", a: 45, u: "ml", o: 1 },{ s: "tomato-juice", a: 90, u: "ml", o: 2 },{ s: "lemon-juice", a: 15, u: "ml", o: 3 },{ s: "salt", a: 0, u: "少许", o: 4 },{ s: "black-pepper", a: 0, u: "少许", o: 5 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["sour","spicy","rich"], tools: ["jigger","bar-spoon"] },
    { slug: "cosmopolitan", nameZh: "大都会", nameEn: "Cosmopolitan", description: "伏特加、蔓越莓、君度和青柠的时尚组合，因《欲望都市》风靡全球。", instructions: ["在摇壶中加入伏特加、君度、蔓越莓汁、青柠汁。","加冰摇晃15秒。","滤入冰过的鸡尾酒杯。","用柠檬皮扭花装饰。"], difficulty: "MEDIUM", method: "SHAKE", glassType: "鸡尾酒杯（马天尼杯）", prepTimeMinutes: 4, estimatedAbv: 18.5, ings: [{ s: "vodka", a: 40, u: "ml", o: 1 },{ s: "cointreau", a: 15, u: "ml", o: 2 },{ s: "cranberry-juice", a: 22, u: "ml", o: 3 },{ s: "lime-juice", a: 10, u: "ml", o: 4 },{ s: "ice", a: 0, u: "适量", o: 0 }], tags: ["sour","sweet","fruity","refreshing"], tools: ["shaker","jigger","strainer"] },
  ];

  for (const c of cocktails) {
    const imgUrl = IMAGE_URLS[c.slug] ?? null;
    const cocktail = await prisma.cocktail.upsert({
      where: { slug: c.slug },
      update: { imageUrl: imgUrl },
      create: {
        slug: c.slug,
        nameZh: c.nameZh,
        nameEn: c.nameEn,
        description: c.description,
        history: c.history ?? null,
        instructions: JSON.stringify(c.instructions),
        difficulty: c.difficulty,
        method: c.method,
        glassType: c.glassType,
        prepTimeMinutes: c.prepTimeMinutes,
        estimatedAbv: c.estimatedAbv,
        imageUrl: imgUrl,
        isFeatured: c.isFeatured ?? false,
        isPublished: true,
      },
    });

    for (const ci of c.ings) {
      if (ingMap[ci.s]) {
        await prisma.cocktailIngredient.upsert({
          where: { cocktailId_ingredientId: { cocktailId: cocktail.id, ingredientId: ingMap[ci.s] } },
          update: {},
          create: {
            cocktailId: cocktail.id,
            ingredientId: ingMap[ci.s],
            amount: ci.a,
            unit: ci.u,
            isOptional: (ci as { opt?: boolean }).opt ?? false,
            isGarnish: (ci as { g?: boolean }).g ?? false,
            sortOrder: ci.o,
          },
        });
      }
    }

    for (const tagSlug of c.tags) {
      if (tagMap[tagSlug]) {
        await prisma.cocktailTasteTag.upsert({
          where: { cocktailId_tasteTagId: { cocktailId: cocktail.id, tasteTagId: tagMap[tagSlug] } },
          update: {},
          create: { cocktailId: cocktail.id, tasteTagId: tagMap[tagSlug], weight: 50 },
        });
      }
    }

    for (const toolSlug of c.tools) {
      if (toolMap[toolSlug]) {
        await prisma.cocktailTool.upsert({
          where: { cocktailId_toolId: { cocktailId: cocktail.id, toolId: toolMap[toolSlug] } },
          update: {},
          create: { cocktailId: cocktail.id, toolId: toolMap[toolSlug], isRequired: true },
        });
      }
    }
  }
  console.log(`导入 ${cocktails.length} 款鸡尾酒配方`);

  console.log("种子数据导入完成！");
}

main()
  .catch((e) => {
    console.error("导入失败:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });