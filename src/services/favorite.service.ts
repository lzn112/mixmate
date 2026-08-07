import prisma from "@/lib/prisma";

export async function getFavorites(userId: string) {
  return prisma.favorite.findMany({
    where: { userId },
    include: {
      cocktail: {
        include: {
          ingredients: { include: { ingredient: true } },
          tasteTags: { include: { tasteTag: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function addFavorite(userId: string, cocktailId: string) {
  return prisma.favorite.upsert({
    where: { userId_cocktailId: { userId, cocktailId } },
    update: {},
    create: { userId, cocktailId },
  });
}

export async function removeFavorite(userId: string, cocktailId: string) {
  return prisma.favorite.deleteMany({
    where: { userId, cocktailId },
  });
}

export async function isFavorite(userId: string, cocktailId: string): Promise<boolean> {
  const fav = await prisma.favorite.findUnique({
    where: { userId_cocktailId: { userId, cocktailId } },
  });
  return fav !== null;
}

export async function getFavoritesWithInventoryMatch(
  userId: string,
  ingredientIds: string[]
) {
  const favorites = await getFavorites(userId);
  return favorites.map((fav) => {
    const totalIngredients = fav.cocktail.ingredients.filter(
      (ci) => !ci.isOptional && !ci.isGarnish
    );
    const owned = totalIngredients.filter((ci) =>
      ingredientIds.includes(ci.ingredientId)
    );
    return {
      ...fav,
      matchRate:
        totalIngredients.length > 0
          ? Math.round((owned.length / totalIngredients.length) * 100)
          : 100,
    };
  });
}
