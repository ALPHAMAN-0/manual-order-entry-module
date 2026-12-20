import { expect, test } from "@playwright/test";
import { fillLine, resetDatabase, selectCustomer } from "./helpers";

test.beforeEach(resetDatabase);

const serverError = {
  status: 500,
  json: { error: { code: "INTERNAL_ERROR", message: "Something went wrong on the server." } },
};

test("the dialog stays open while a customer is being saved", async ({ page }) => {
  await page.route("**/api/customers", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    await route.continue();
  });
  await page.goto("/");
  await page.getByRole("button", { name: "+ Create New Customer" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Name").fill("Karim Ahmed");
  await dialog.getByLabel("Phone number").fill("01911000003");
  await dialog.getByLabel("Delivery address").fill("Uttara, Dhaka");
  await dialog.getByRole("button", { name: "Save customer" }).click();
  await page.keyboard.press("Escape");
  await expect(dialog.getByRole("button", { name: "Saving…" })).toBeVisible();
  await expect(page.getByTestId("selected-customer")).toContainText("Karim Ahmed");
  await expect(dialog).toBeHidden();
});

test("a failed search does not leave older results to choose from", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("combobox", { name: "Customer" });
  const results = page.getByRole("listbox", { name: "Customers" }).getByRole("option");
  await search.fill("rahim");
  await expect(results).toHaveCount(1);
  await page.route("**/api/customers?*", (route) => route.fulfill(serverError));
  await search.fill("rahim u");
  await expect(page.getByText("Something went wrong on the server.")).toBeVisible();
  await expect(results).toHaveCount(0);
});

test("the arrow keys keep the highlighted customer in view, and Enter selects it", async ({ page, request }) => {
  for (let index = 10; index < 30; index += 1) {
    await request.post("/api/customers", {
      data: { name: `Buyer ${index}`, phone: `019110000${index}`, address: "Dhaka" },
    });
  }
  await page.goto("/");
  const search = page.getByRole("combobox", { name: "Customer" });
  await search.fill("buyer");
  await expect(page.getByRole("option", { name: "Buyer 10" })).toBeVisible();
  for (let step = 0; step < 15; step += 1) await search.press("ArrowDown");
  await expect(page.getByRole("option", { name: "Buyer 25" })).toBeInViewport({ ratio: 0.9 });
  await search.press("Enter");
  await expect(page.getByTestId("selected-customer")).toContainText("Buyer 25");
});

test("keyboard focus stays on the save button when saving fails", async ({ page }) => {
  await page.route("**/api/orders", (route) => route.fulfill(serverError));
  await page.goto("/");
  await selectCustomer(page, "rahim", "Rahim Uddin");
  await fillLine(page, 1, "Wireless Mouse", 1);
  const save = page.getByRole("button", { name: "Save order" });
  await save.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("alert").filter({ hasText: "Something went wrong" })).toBeVisible();
  await expect(save).toBeFocused();
});
