import { NextRequest } from "next/server";
import { getCocktailBySlug } from "@/services/cocktail.service";
import { successResponse, errorResponse, handleApiError } from "@/lib/api-response";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const cocktail = await getCocktailBySlug(slug);
    if (!cocktail) {
      return errorResponse("NOT_FOUND", "配方不存在", 404);
    }
    return successResponse(cocktail);
  } catch (error) {
    return handleApiError(error);
  }
}
