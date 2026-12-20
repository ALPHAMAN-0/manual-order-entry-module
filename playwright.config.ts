import { defineConfig, devices } from "@playwright/test";
import { databaseUrlFor } from "./scripts/lib/env";

const PORT = 3100;

export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.spec.ts",
  globalSetup: "./e2e/global-setup.ts",
  // The tests share one database and reset it before each test.
  workers: 1,
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: [["list"]],
  timeout: 30_000,
  use: {
    ...devices["Desktop Chrome"],
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  webServer: {
    command: `npm run build && npm run start -- --port ${PORT}`,
    url: `http://localhost:${PORT}/orders`,
    timeout: 180_000,
    reuseExistingServer: false,
    env: { DATABASE_URL: databaseUrlFor("e2e") },
  },
});
