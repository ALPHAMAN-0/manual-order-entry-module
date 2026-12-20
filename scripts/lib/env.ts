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

/** Same server and user, but a separate database, e.g. orders_dev -> orders_dev_test. */
export function databaseUrlFor(purpose: "test" | "e2e"): string {
  const url = new URL(requireDatabaseUrl());
  url.pathname = `${url.pathname}_${purpose}`;
  return url.toString();
}
