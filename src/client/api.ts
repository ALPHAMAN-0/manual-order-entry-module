import type { ApiErrorBody, PageMeta } from "@/lib/types";

/** An error response from the API, with the details the server sent. */
export class ApiError extends Error {
  constructor(readonly body: ApiErrorBody) {
    super(body.message);
    this.name = "ApiError";
  }
}

export interface ApiResponse<T> {
  data: T;
  meta?: PageMeta;
}

function isErrorResponse(body: unknown): body is { error: ApiErrorBody } {
  return typeof body === "object" && body !== null && "error" in body;
}

async function request<T>(path: string, init: RequestInit): Promise<ApiResponse<T>> {
  let response: Response;
  try {
    response = await fetch(path, init);
  } catch {
    throw new Error("Cannot reach the server. Check your connection and try again.");
  }
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok || body === null) {
    if (isErrorResponse(body)) throw new ApiError(body.error);
    throw new Error("The server sent an unexpected response. Please try again.");
  }
  return body as ApiResponse<T>;
}

export function apiGet<T>(path: string, signal: AbortSignal): Promise<ApiResponse<T>> {
  return request<T>(path, { signal });
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const response = await request<T>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return response.data;
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}
