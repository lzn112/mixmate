import { requireAdmin } from "@/lib/auth";
import { successResponse, handleApiError } from "@/lib/api-response";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    await requireAdmin();

    const [cocktailCount, publishedCocktailCount, ingredientCount, userCount, favoriteCount, tasteTagCount] =
      await Promise.all([
        prisma.cocktail.count(),
        prisma.cocktail.count({ where: { isPublished: true } }),
        prisma.ingredient.count(),
        prisma.user.count(),
        prisma.favorite.count(),
        prisma.tasteTag.count(),
      ]);

    return successResponse({
      cocktailCount,
      publishedCocktailCount,
      ingredientCount,
      userCount,
      favoriteCount,
      tasteTagCount,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
