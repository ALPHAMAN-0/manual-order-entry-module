import { expect, test } from "@playwright/test";
import { holdRequests, line, resetDatabase } from "./helpers";

test.beforeEach(resetDatabase);

const order = {
  customerId: 1,
  items: [{ productId: 1, quantity: 1 }],
  paymentStatus: "PAID",
  paymentMethod: "CASH",
};

test("the order form shows a skeleton until the products arrive", async ({ page }) => {
  const release = await holdRequests(page, "**/api/products");
  await page.goto("/");
  await expect(page.getByTestId("products-skeleton")).toBeVisible();
  await expect(line(page, 1)).toBeHidden();
  release();
  await expect(line(page, 1)).toBeVisible();
  await expect(page.getByTestId("products-skeleton")).toBeHidden();
});

test("the customer search shows a skeleton until the results arrive", async ({ page }) => {
  const release = await holdRequests(page, "**/api/customers?*");
  await page.goto("/");
  await page.getByRole("combobox", { name: "Customer" }).click();
  await expect(page.getByTestId("customers-skeleton")).toBeVisible();
  release();
  await expect(page.getByRole("option", { name: "Rahim Uddin" })).toBeVisible();
  await expect(page.getByTestId("customers-skeleton")).toBeHidden();
});

test("the order list shows a skeleton until the orders arrive", async ({ page, request }) => {
  await request.post("/api/orders", { data: order });
  const release = await holdRequests(page, "**/api/orders?*");
  await page.goto("/orders");
  await expect(page.getByTestId("orders-skeleton")).toBeVisible();
  release();
  await expect(page.getByRole("row", { name: /#ORD-1001/ })).toBeVisible();
  await expect(page.getByTestId("orders-skeleton")).toBeHidden();
});

test("clearing a search without matches does not claim that there are no orders", async ({ page, request }) => {
  await request.post("/api/orders", { data: order });
  await page.goto("/orders");
  const search = page.getByRole("searchbox", { name: "Search orders" });
  await search.fill("nobody");
  await expect(page.getByText("No orders match")).toBeVisible();

  const release = await holdRequests(page, "**/api/orders?*");
  await search.fill("");
  await expect(page.getByTestId("orders-skeleton")).toBeVisible();
  await expect(page.getByText("No orders yet")).toBeHidden();
  release();
  await expect(page.getByRole("row", { name: /#ORD-1001/ })).toBeVisible();
});

test("the skeletons fit a phone screen", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await holdRequests(page, "**/api/**");
  for (const [path, skeleton] of [["/", "products-skeleton"], ["/orders", "orders-skeleton"]] as const) {
    await page.goto(path);
    await expect(page.getByTestId(skeleton)).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  }
});
