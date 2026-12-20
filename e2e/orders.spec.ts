import { expect, test } from "@playwright/test";
import { fillLine, holdRequests, line, resetDatabase, selectCustomer } from "./helpers";

test.beforeEach(resetDatabase);

test("creates a multi-line partial order, deducts stock and lists it", async ({ page }) => {
  await page.goto("/");
  await selectCustomer(page, "01711", "Rahim Uddin");

  await fillLine(page, 1, "Wireless Mouse", 2);
  await page.getByRole("button", { name: "Add product" }).click();
  await fillLine(page, 2, "USB-C Hub", 2);

  await expect(line(page, 1).getByTestId("available-stock")).toHaveText("10");
  await expect(line(page, 1).getByTestId("unit-price")).toHaveText("৳850.00");
  await expect(line(page, 2).getByTestId("line-subtotal")).toHaveText("৳4,501.00");
  await expect(page.getByTestId("order-total")).toHaveText("৳6,201.00");

  await page.getByRole("radio", { name: "Partial Pay" }).check();
  await page.getByLabel("Paid amount").fill("1200.50");
  await page.getByLabel("Settlement account").selectOption({ label: "bKash" });
  await expect(page.getByTestId("due-amount")).toHaveText("৳5,000.50");

  await page.getByRole("button", { name: "Save order" }).click();
  await expect(page.getByRole("status")).toContainText("#ORD-1001");

  await fillLine(page, 1, "Wireless Mouse", 1);
  await expect(line(page, 1).getByTestId("available-stock")).toHaveText("8");

  await page.getByRole("link", { name: "All orders", exact: true }).click();
  const row = page.getByRole("row", { name: /#ORD-1001/ });
  await expect(row).toContainText("Admin-Manual");
  await expect(row).toContainText("Rahim Uddin");
  await expect(row).toContainText("01711000001");
  await expect(row).toContainText("Wireless Mouse + 1 more");
  await expect(row).toContainText("৳6,201.00");
  await expect(row).toContainText("Partial");
  await expect(row).toContainText("bKash");
  await expect(row).toContainText("৳1,200.50");
  await expect(row).toContainText("৳5,000.50");
});

test("creating a customer in the dialog selects them and keeps the rest of the form", async ({ page }) => {
  await page.goto("/");
  await fillLine(page, 1, "Mechanical Keyboard", 3);
  await page.getByRole("button", { name: "Add product" }).click();
  await fillLine(page, 2, "27-inch IPS Monitor", 1);
  await page.getByRole("radio", { name: "Partial Pay" }).check();
  await page.getByLabel("Paid amount").fill("5000");
  await page.getByLabel("Settlement account").selectOption({ label: "Nagad" });

  await page.getByRole("button", { name: "+ Create New Customer" }).click();
  const dialog = page.getByRole("dialog", { name: "Create new customer" });

  await dialog.getByLabel("Name").fill("Karim Ahmed");
  await dialog.getByLabel("Phone number").fill("+880 1711-000001");
  await dialog.getByLabel("Delivery address").fill("Sector 7, Uttara, Dhaka");
  await dialog.getByRole("button", { name: "Save customer" }).click();
  await expect(dialog).toContainText("already exists");

  await dialog.getByLabel("Phone number").fill("01911000003");
  await dialog.getByRole("button", { name: "Save customer" }).click();
  await expect(dialog).toBeHidden();

  await expect(page.getByTestId("selected-customer")).toContainText("Karim Ahmed");
  await expect(line(page, 1).getByLabel("Product").locator("option:checked")).toContainText("Mechanical Keyboard");
  await expect(line(page, 1).getByLabel("Quantity")).toHaveValue("3");
  await expect(line(page, 2).getByLabel("Product").locator("option:checked")).toContainText("27-inch IPS Monitor");
  await expect(page.getByRole("radio", { name: "Partial Pay" })).toBeChecked();
  await expect(page.getByLabel("Paid amount")).toHaveValue("5000");
  await expect(page.getByLabel("Settlement account").locator("option:checked")).toHaveText("Nagad");

  await page.getByRole("button", { name: "Save order" }).click();
  await expect(page.getByRole("status")).toContainText("#ORD-1001");
});

test("blocks a quantity above the available stock", async ({ page }) => {
  await page.goto("/");
  await selectCustomer(page, "nusrat", "Nusrat Jahan");
  await fillLine(page, 1, "27-inch IPS Monitor", 3);
  await expect(line(page, 1)).toContainText("Only 2 in stock.");

  await page.getByRole("button", { name: "Save order" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Line 1" })).toBeVisible();
  await page.goto("/orders");
  await expect(page.getByText("No orders yet")).toBeVisible();
});

test("shows the server error and the new stock when someone else buys the last items", async ({ page, request }) => {
  await page.goto("/");
  await selectCustomer(page, "nusrat", "Nusrat Jahan");
  await fillLine(page, 1, "27-inch IPS Monitor", 2);

  const other = await request.post("/api/orders", {
    data: {
      customerId: 1,
      items: [{ productId: 3, quantity: 1 }],
      paymentStatus: "DUE",
      paymentMethod: "CASH",
    },
  });
  expect(other.status()).toBe(201);

  await page.getByRole("button", { name: "Save order" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Not enough stock" })).toBeVisible();
  await expect(line(page, 1).getByTestId("available-stock")).toHaveText("1");
  await expect(line(page, 1).getByLabel("Quantity")).toHaveValue("2");
  await expect(page.getByTestId("selected-customer")).toContainText("Nusrat Jahan");
});

test("searches and filters the order list", async ({ page, request }) => {
  for (const [customerId, paymentStatus] of [[1, "PAID"], [2, "DUE"], [2, "PAID"]] as const) {
    await request.post("/api/orders", {
      data: { customerId, items: [{ productId: 1, quantity: 1 }], paymentStatus, paymentMethod: "CASH" },
    });
  }
  await page.goto("/orders");
  const orders = page.getByRole("row", { name: /#ORD-/ });
  await expect(orders).toHaveCount(3);

  await page.getByRole("searchbox", { name: "Search orders" }).fill("nusrat");
  await expect(orders).toHaveCount(2);
  await page.getByLabel("Payment status").selectOption({ label: "Due-Unpaid" });
  await expect(orders).toHaveCount(1);
  await expect(orders).toContainText("#ORD-1002");

  await page.getByRole("searchbox", { name: "Search orders" }).fill("#ORD-1001");
  await expect(page.getByText("No orders match")).toBeVisible();
});

test("shows an error with a retry button when products cannot be loaded", async ({ page }) => {
  let isFailing = true;
  await page.route("**/api/products", (route) =>
    isFailing
      ? route.fulfill({
          status: 500,
          json: { error: { code: "INTERNAL_ERROR", message: "Something went wrong on the server." } },
        })
      : route.continue(),
  );
  await page.goto("/");
  await expect(page.getByText("Something went wrong on the server.")).toBeVisible();
  isFailing = false;
  await page.getByRole("button", { name: "Try again" }).click();
  await fillLine(page, 1, "Wireless Mouse", 1);
  await expect(page.getByTestId("order-total")).toHaveText("৳850.00");
});

test("fits a phone screen without sideways scrolling", async ({ page, request }) => {
  await request.post("/api/orders", {
    data: { customerId: 1, items: [{ productId: 1, quantity: 1 }], paymentStatus: "PAID", paymentMethod: "CASH" },
  });
  await page.setViewportSize({ width: 375, height: 812 });
  for (const [path, text] of [["/", "Save order"], ["/orders", "#ORD-1001"]] as const) {
    await page.goto(path);
    await expect(page.getByText(text).first()).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  }
});

test("the form cannot be changed while the order is being saved", async ({ page }) => {
  await page.goto("/");
  await selectCustomer(page, "rahim", "Rahim Uddin");
  await fillLine(page, 1, "Wireless Mouse", 2);
  const release = await holdRequests(page, "**/api/orders");
  await page.getByRole("button", { name: "Save order" }).click();
  await expect(page.getByRole("button", { name: "Saving…" })).toBeVisible();

  const quantity = line(page, 1).getByLabel("Quantity");
  await quantity.pressSequentially("5");
  await expect(quantity).toHaveValue("2");
  await page.getByRole("button", { name: "+ Create New Customer" }).click({ force: true });
  await expect(page.getByRole("dialog")).toBeHidden();

  release();
  await expect(page.getByRole("status")).toContainText("#ORD-1001");
});

test("the order summary stays on screen while a long order is scrolled", async ({ page }) => {
  await page.goto("/");
  const addProduct = page.getByRole("button", { name: "Add product" });
  for (let count = 0; count < 15; count += 1) await addProduct.click();
  await page.getByRole("radio", { name: "Full Pay" }).scrollIntoViewIfNeeded();
  await expect(page.getByTestId("order-total")).toBeInViewport();
  await expect(page.getByRole("button", { name: "Save order" })).toBeInViewport();
});
