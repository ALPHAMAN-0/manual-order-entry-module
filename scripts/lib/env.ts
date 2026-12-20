import { existsSync } from "node:fs";

/** Loads .env when it exists. Variables that are already set keep their value. */
export function loadEnv(): void {
  if (existsSync(".env")) process.loadEnvFile(".env");
}

export function requireDatabaseUrl(): string {
  loadEnv();
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env first.");
  }
  return url;
}

/**
 * The connection for migrations, seed and reset. Hosts with a connection pooler give a second,
 * direct URL: migrations hold a lock for a whole session, which a pooler does not support.
 */
export function adminDatabaseUrl(): string {
  loadEnv();
  return process.env.DATABASE_URL_UNPOOLED || requireDatabaseUrl();
}

export function isLocalDatabase(url: string): boolean {
  return ["localhost", "127.0.0.1", "[::1]"].includes(new URL(url).hostname);
}

/** Same server and user, but a separate database, e.g. orders_dev -> orders_dev_test. */
export function databaseUrlFor(purpose: "test" | "e2e"): string {
  const url = new URL(requireDatabaseUrl());
  url.pathname = `${url.pathname}_${purpose}`;
  return url.toString();
}
