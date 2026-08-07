/**
 * 鉴权模块
 *
 * 支持两种模式:
 * 1. DEV_MODE: 使用开发用户, 从数据库读取角色
 * 2. 生产模式: 使用 Supabase Auth, 从数据库读取角色
 *
 * 管理员身份必须从数据库 User.role 读取, 不信任 user_metadata。
 */

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import { UnauthorizedError, ForbiddenError } from "@/lib/errors";

export interface AuthUser {
  id: string;
  email: string;
  nickname: string | null;
  avatarUrl: string | null;
  role: "USER" | "ADMIN";
}

const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === "true";

// 开发模式匿名用户 ID, 必须与 seed 中的开发用户一致
const DEV_USER_ID = "dev-user-001";

async function getDevUser(): Promise<AuthUser | null> {
  const dbUser = await prisma.user.findUnique({
    where: { id: DEV_USER_ID },
  });

  if (!dbUser) return null;

  return {
    id: dbUser.id,
    email: dbUser.email,
    nickname: dbUser.nickname,
    avatarUrl: dbUser.avatarUrl,
    role: (dbUser.role as "USER" | "ADMIN") ?? "USER",
  };
}

async function createSupabaseServerClient() {
  if (isDevMode) return null;

  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options: Record<string, unknown> }>) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options as never);
          });
        },
      },
    }
  );
}

/**
 * 服务端获取当前用户 - 从数据库读取角色
 */
export async function getServerUser(): Promise<AuthUser | null> {
  if (isDevMode) return getDevUser();

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) return null;

    // 从数据库读取用户角色 (不信任 user_metadata)
    const dbUser = await prisma.user.findUnique({
      where: { email: user.email ?? "" },
    });

    return {
      id: user.id,
      email: user.email ?? "",
      nickname: dbUser?.nickname ?? user.user_metadata?.nickname ?? null,
      avatarUrl: dbUser?.avatarUrl ?? user.user_metadata?.avatar_url ?? null,
      role: (dbUser?.role as "USER" | "ADMIN") ?? "USER",
    };
  } catch {
    return null;
  }
}

/**
 * 判断是否为管理员
 */
export async function isAdmin(): Promise<boolean> {
  const user = await getServerUser();
  return user?.role === "ADMIN";
}

/**
 * 管理员权限校验, 非管理员抛出错误
 */
export async function requireAdmin(): Promise<AuthUser> {
  const user = await getServerUser();
  if (!user) {
    throw new UnauthorizedError("请先登录");
  }
  if (user.role !== "ADMIN") {
    throw new ForbiddenError("需要管理员权限");
  }
  return user;
}

/**
 * 需要登录的权限校验
 */
export async function requireAuth(): Promise<AuthUser> {
  const user = await getServerUser();
  if (!user) {
    throw new UnauthorizedError("请先登录");
  }
  return user;
}
