import { describe, it, expect } from "vitest";
import {
  AppError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  ValidationError,
  InternalServerError,
} from "@/lib/errors";
import { handleApiError, successResponse, errorResponse } from "@/lib/api-response";
import { ZodError, z } from "zod";

describe("errors", () => {
  it("AppError 应该包含正确的 code 和 status", () => {
    const error = new AppError("TEST", 418, "test message");
    expect(error.code).toBe("TEST");
    expect(error.status).toBe(418);
    expect(error.message).toBe("test message");
    expect(error.name).toBe("AppError");
  });

  it("UnauthorizedError status 401", () => {
    const error = new UnauthorizedError();
    expect(error.status).toBe(401);
  });

  it("ForbiddenError status 403", () => {
    const error = new ForbiddenError();
    expect(error.status).toBe(403);
  });

  it("NotFoundError status 404", () => {
    const error = new NotFoundError();
    expect(error.status).toBe(404);
  });

  it("ConflictError status 409", () => {
    const error = new ConflictError();
    expect(error.status).toBe(409);
  });

  it("ValidationError status 400", () => {
    const error = new ValidationError("invalid input");
    expect(error.status).toBe(400);
    expect(error.message).toBe("invalid input");
  });

  it("InternalServerError status 500", () => {
    const error = new InternalServerError();
    expect(error.status).toBe(500);
  });
});

describe("api-response handleApiError", () => {
  it("处理 ZodError 返回 400", async () => {
    const schema = z.object({ name: z.string() });
    let zodError: ZodError | null = null;
    try {
      schema.parse({ name: 123 });
    } catch (e) {
      zodError = e as ZodError;
    }

    const res = handleApiError(zodError);
    const body = await res.json();
    expect(res.status).toBe(400);
    expect(body.error.code).toBe("VALIDATION_ERROR");
  });

  it("处理 AppError 使用其 status", async () => {
    const res = handleApiError(new ForbiddenError("no access"));
    const body = await res.json();
    expect(res.status).toBe(403);
    expect(body.error.code).toBe("FORBIDDEN");
  });

  it("处理普通 Error 返回 500", async () => {
    const res = handleApiError(new Error("boom"));
    const body = await res.json();
    expect(res.status).toBe(500);
    expect(body.error.code).toBe("INTERNAL_ERROR");
  });
});

describe("successResponse", () => {
  it("返回 success: true", async () => {
    const res = successResponse({ hello: "world" });
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.hello).toBe("world");
    expect(res.status).toBe(200);
  });

  it("支持自定义 status", async () => {
    const res = successResponse({ id: 1 }, 201);
    expect(res.status).toBe(201);
  });
});

describe("errorResponse", () => {
  it("返回 error 结构", async () => {
    const res = errorResponse("ERR", "something wrong", 422);
    const body = await res.json();
    expect(body.success).toBe(false);
    expect(body.error.code).toBe("ERR");
    expect(body.error.message).toBe("something wrong");
    expect(res.status).toBe(422);
  });
});
