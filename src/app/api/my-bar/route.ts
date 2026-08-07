import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getUserInventory, addToInventory, updateInventoryItem, removeFromInventory } from "@/services/inventory.service";
import { addInventorySchema, updateInventorySchema } from "@/schemas";
import { successResponse, errorResponse, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    const user = await requireAuth();
    const inventory = await getUserInventory(user.id);
    return successResponse({ inventory });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const data = addInventorySchema.parse(body);

    const item = await addToInventory(user.id, data.ingredientId, data.quantity, data.unit, data.isFavorite);
    return successResponse(item, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const { id, ...data } = body;
    if (!id) return errorResponse("VALIDATION_ERROR", "缺少 id", 400);

    const validated = updateInventorySchema.parse(data);
    const item = await updateInventoryItem(user.id, id, validated);
    return successResponse(item);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await requireAuth();
    const { searchParams } = request.nextUrl;
    const id = searchParams.get("id");
    if (!id) return errorResponse("VALIDATION_ERROR", "缺少 id", 400);

    await removeFromInventory(user.id, id);
    return successResponse({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
