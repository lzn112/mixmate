import prisma from "@/lib/prisma";
import { NotFoundError } from "@/lib/errors";

export async function getUserInventory(userId: string) {
  return prisma.userInventory.findMany({
    where: { userId },
    include: { ingredient: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function addToInventory(
  userId: string,
  ingredientId: string,
  quantity = 1,
  unit = "瓶",
  isFavorite = false
) {
  const existing = await prisma.userInventory.findUnique({
    where: { userId_ingredientId: { userId, ingredientId } },
  });
  if (existing) {
    return prisma.userInventory.update({
      where: { id: existing.id },
      data: { quantity: existing.quantity + quantity, updatedAt: new Date() },
      include: { ingredient: true },
    });
  }
  return prisma.userInventory.create({
    data: { userId, ingredientId, quantity, unit, isFavorite },
    include: { ingredient: true },
  });
}

export async function updateInventoryItem(
  userId: string,
  id: string,
  data: { quantity?: number; unit?: string; isFavorite?: boolean }
) {
  // 验证数据所有权: 同时匹配 id 和 userId
  const existing = await prisma.userInventory.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new NotFoundError("库存记录不存在");
  }

  if (existing.userId !== userId) {
    throw new NotFoundError("库存记录不存在");
  }

  return prisma.userInventory.update({
    where: { id },
    data,
    include: { ingredient: true },
  });
}

export async function removeFromInventory(userId: string, id: string) {
  // 验证数据所有权: 同时匹配 id 和 userId
  const result = await prisma.userInventory.deleteMany({
    where: { id, userId },
  });

  if (result.count === 0) {
    throw new NotFoundError("库存记录不存在");
  }

  return result;
}

export async function getUserInventoryIngredientIds(userId: string): Promise<string[]> {
  const items = await prisma.userInventory.findMany({
    where: { userId },
    select: { ingredientId: true },
  });
  return items.map((i) => i.ingredientId);
}

export async function getUserTools(userId: string) {
  return prisma.userTool.findMany({
    where: { userId },
    include: { tool: true },
  });
}

export async function addUserTool(userId: string, toolId: string) {
  return prisma.userTool.upsert({
    where: { userId_toolId: { userId, toolId } },
    update: {},
    create: { userId, toolId },
  });
}

export async function removeUserTool(userId: string, toolId: string) {
  return prisma.userTool.deleteMany({
    where: { userId, toolId },
  });
}
