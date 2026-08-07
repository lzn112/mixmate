import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AppError } from "./errors";

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export function successResponse<T>(data: T, status = 200) {
  return NextResponse.json(
    { success: true, data } satisfies ApiResponse<T>,
    { status }
  );
}

export function errorResponse(
  code: string,
  message: string,
  status = 400,
  details?: unknown
) {
  return NextResponse.json(
    {
      success: false,
      error: { code, message, details },
    } satisfies ApiResponse,
    { status }
  );
}

export function handleApiError(error: unknown) {
  // Zod 校验错误
  if (error instanceof ZodError) {
    return errorResponse(
      "VALIDATION_ERROR",
      "输入参数校验失败",
      400,
      error.errors
    );
  }

  // 自定义业务异常
  if (error instanceof AppError) {
    return errorResponse(error.code, error.message, error.status, error.details);
  }

  // 未知异常
  const isDev = process.env.NODE_ENV === "development";
  const message = isDev ? (error instanceof Error ? error.message : "服务器内部错误") : "服务器内部错误";

  if (error instanceof Error) {
    console.error("API Error:", error.message);
  } else {
    console.error("Unknown API Error:", error);
  }

  return errorResponse("INTERNAL_ERROR", message, 500);
}
