import { NextResponse, type NextRequest } from "next/server";
import type { z } from "zod";
import type { ApiErrorBody, PageMeta } from "@/lib/types";
import { AppError } from "./errors";

export function ok<T>(data: T, meta?: PageMeta): NextResponse {
  return NextResponse.json(meta ? { data, meta } : { data });
}

export function created<T>(data: T): NextResponse {
  return NextResponse.json({ data }, { status: 201 });
}

function failure(status: number, error: ApiErrorBody): NextResponse {
  return NextResponse.json({ error }, { status });
}

/** Runs a route handler and turns anything it throws into a JSON error response. */
export async function handle(run: () => Promise<NextResponse>): Promise<NextResponse> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof AppError) {
      return failure(error.status, { code: error.code, message: error.message, ...error.details });
    }
    console.error("Unhandled API error:", error);
    return failure(500, {
      code: "INTERNAL_ERROR",
      message: "Something went wrong on the server. Please try again.",
    });
  }
}

/** Checks the input against the schema, or throws a 400 with one message per field. */
function validate<Schema extends z.ZodType>(schema: Schema, input: unknown): z.output<Schema> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;

  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    fields[issue.path.join(".") || "body"] ??= issue.message;
  }
  throw new AppError(400, "VALIDATION_ERROR", "Some values are missing or not valid.", { fields });
}

export async function parseBody<Schema extends z.ZodType>(
  request: NextRequest,
  schema: Schema,
): Promise<z.output<Schema>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new AppError(400, "INVALID_JSON", "The request body is not valid JSON.");
  }
  return validate(schema, body);
}

export function parseQuery<Schema extends z.ZodType>(
  request: NextRequest,
  schema: Schema,
): z.output<Schema> {
  return validate(schema, Object.fromEntries(request.nextUrl.searchParams));
}
