import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

/** Takes the pictures in docs/screenshots from the running app: npm run screenshots */
export default defineConfig(base, {
  testMatch: "**/screenshots.ts",
});
