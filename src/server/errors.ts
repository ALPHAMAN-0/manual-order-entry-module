import type { ApiErrorBody, ErrorCode } from "@/lib/types";

/** An error the client is meant to see, with the HTTP status that goes with it. */
export class AppError extends Error {
  constructor(
    readonly status: 400 | 404 | 409,
    readonly code: ErrorCode,
    message: string,
    readonly details: Pick<ApiErrorBody, "fields" | "shortages"> = {},
  ) {
    super(message);
    this.name = "AppError";
  }
}
