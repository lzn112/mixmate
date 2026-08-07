import { NextRequest } from "next/server";
import { getAllIngredients } from "@/services/ingredient.service";
import { successResponse, handleApiError } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const category = searchParams.get("category") ?? undefined;

    const ingredients = await getAllIngredients(category);
    return successResponse({ ingredients });
  } catch (error) {
    return handleApiError(error);
  }
}
