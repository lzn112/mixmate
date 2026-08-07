import { NextRequest } from "next/server";
import { getRecommendations } from "@/services/recommendation.service";
import { recommendationRequestSchema } from "@/schemas";
import { getServerUser } from "@/lib/auth";
import { successResponse, handleApiError } from "@/lib/api-response";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = recommendationRequestSchema.parse(body);

    // 获取当前用户（用于收藏偏好）
    const user = await getServerUser();

    const recommendations = await getRecommendations({
      ingredientIds: data.ingredientIds || [],
      tasteTagSlugs: data.tasteTagSlugs || [],
      maxMissingIngredients: data.maxMissingIngredients ?? 2,
      allowSubstitutions: data.allowSubstitutions ?? true,
      scenario: data.scenario,
      toolSlugs: data.toolSlugs || [],
      userId: user?.id, // 传入 userId 用于收藏偏好
      preferredAbv: data.preferredAbv ?? null,
    });

    return successResponse({ recommendations, total: recommendations.length });
  } catch (error) {
    return handleApiError(error);
  }
}
