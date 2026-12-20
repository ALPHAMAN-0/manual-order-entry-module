import { afterEach, describe, expect, it, vi } from "vitest";
import { adminDatabaseUrl, isLocalDatabase } from "../../scripts/lib/env";

afterEach(() => vi.unstubAllEnvs());

describe("adminDatabaseUrl", () => {
  it("prefers the direct connection, because migrations need a session of their own", () => {
    vi.stubEnv("DATABASE_URL", "postgresql://u@host-pooler/db");
    vi.stubEnv("DATABASE_URL_UNPOOLED", "postgresql://u@host/db");
    expect(adminDatabaseUrl()).toBe("postgresql://u@host/db");
  });

  it("uses DATABASE_URL when there is no separate direct connection", () => {
    vi.stubEnv("DATABASE_URL", "postgresql://u@localhost/db");
    vi.stubEnv("DATABASE_URL_UNPOOLED", "");
    expect(adminDatabaseUrl()).toBe("postgresql://u@localhost/db");
  });
});

describe("isLocalDatabase", () => {
  it.each([
    ["postgresql://u@localhost:5433/orders_dev", true],
    ["postgresql://u@127.0.0.1/orders_dev", true],
    ["postgresql://u@ep-example.ap-southeast-1.aws.neon.tech/neondb", false],
    ["postgresql://u@localhost.example.com/db", false],
  ])("%s -> %s", (url, expected) => {
    expect(isLocalDatabase(url)).toBe(expected);
  });
});
