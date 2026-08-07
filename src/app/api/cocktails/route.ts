import { NextRequest } from "next/server";
import { getCocktails } from "@/services/cocktail.service";
import { cocktailQuerySchema } from "@/schemas";
import { getServerUser } from "@/lib/auth";
import { successResponse, handleApiError } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const rawParams = Object.fromEntries(searchParams.entries());

    const params = cocktailQuerySchema.parse(rawParams);

    // 转换查询参数
    const serviceParams = {
      ...params,
      isFeatured: rawParams.isFeatured === "true" ? true : rawParams.isFeatured === "false" ? false : undefined,
      isPublished: rawParams.isPublished === "true" ? true : rawParams.isPublished === "false" ? false : undefined,
    };

    // 管理后台可以查看未发布的配方
    const user = await getServerUser();
    if (user?.role === "ADMIN" && serviceParams.isPublished === undefined) {
      serviceParams.isPublished = undefined; // 管理员默认查看全部
    }

    const data = await getCocktails(serviceParams);
    return successResponse(data);
  } catch (error) {
    return handleApiError(error);
  }
}
