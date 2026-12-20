import { describe, expect, it } from "vitest";
import { withVerifiedTls } from "@/lib/database-url";

describe("withVerifiedTls", () => {
  it.each(["require", "prefer", "verify-ca"])("turns sslmode=%s into verify-full", (mode) => {
    expect(withVerifiedTls(`postgresql://u@host/db?sslmode=${mode}&channel_binding=require`)).toBe(
      "postgresql://u@host/db?sslmode=verify-full&channel_binding=require",
    );
  });

  it.each([
    "postgresql://u@localhost:5433/orders_dev",
    "postgresql://u@host/db?sslmode=verify-full",
    "postgresql://u@host/db?sslmode=disable",
  ])("leaves %s as it is", (url) => {
    expect(withVerifiedTls(url)).toBe(url);
  });
});
