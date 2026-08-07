import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getFavorites, addFavorite, removeFavorite } from "@/services/favorite.service";
import { addFavoriteSchema } from "@/schemas";
import { successResponse, errorResponse, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    const user = await requireAuth();
    const favorites = await getFavorites(user.id);
    return successResponse({ favorites });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const data = addFavoriteSchema.parse(body);

    await addFavorite(user.id, data.cocktailId);
    return successResponse({ favorited: true }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await requireAuth();
    const { searchParams } = request.nextUrl;
    const cocktailId = searchParams.get("cocktailId");
    if (!cocktailId) return errorResponse("VALIDATION_ERROR", "缺少 cocktailId", 400);

    await removeFavorite(user.id, cocktailId);
    return successResponse({ unfavorited: true });
  } catch (error) {
    return handleApiError(error);
  }
}
