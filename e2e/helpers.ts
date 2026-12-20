import type { Locator, Page } from "@playwright/test";
import { resetData, withClient } from "../scripts/lib/database";
import { databaseUrlFor } from "../scripts/lib/env";

export async function resetDatabase(): Promise<void> {
  await withClient(databaseUrlFor("e2e"), resetData);
}

export function line(page: Page, number: number): Locator {
  return page.getByRole("group", { name: `Line ${number}`, exact: true });
}

export async function selectCustomer(page: Page, search: string, name: string): Promise<void> {
  await page.getByRole("combobox", { name: "Customer" }).fill(search);
  await page.getByRole("option", { name }).click();
}

export async function fillLine(
  page: Page,
  number: number,
  product: string,
  quantity: number,
): Promise<void> {
  const row = line(page, number);
  const select = row.getByLabel("Product");
  const value = await select.locator("option", { hasText: product }).getAttribute("value");
  await select.selectOption(value);
  await row.getByLabel("Quantity").fill(String(quantity));
}

export async function holdRequests(page: Page, url: string): Promise<() => void> {
  let release = (): void => undefined;
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(url, async (route) => {
    await released;
    await route.continue();
  });
  return release;
}
