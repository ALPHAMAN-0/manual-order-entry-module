import { expect, test } from "@playwright/test";
import { fillLine, line, resetDatabase, selectCustomer } from "./helpers";

const DIR = "docs/screenshots";

test.use({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
test.beforeEach(resetDatabase);

test("order entry", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("combobox", { name: "Customer" }).fill("01");
  await expect(page.getByRole("listbox", { name: "Customers" }).getByRole("option")).toHaveCount(2);
  await page.screenshot({ path: `${DIR}/01-search-customer.png`, fullPage: true });
  await page.getByRole("combobox", { name: "Customer" }).press("Escape");

  await fillLine(page, 1, "Wireless Mouse", 2);
  await page.getByRole("button", { name: "Add product" }).click();
  await fillLine(page, 2, "USB-C Hub", 3);
  await page.getByRole("radio", { name: "Partial Pay" }).check();
  await page.getByLabel("Paid amount").fill("5000");
  await page.getByLabel("Settlement account").selectOption({ label: "bKash" });

  await page.getByRole("button", { name: "+ Create New Customer" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Name").fill("Karim Ahmed");
  await dialog.getByLabel("Phone number").fill("01711000001");
  await dialog.getByLabel("Delivery address").fill("Sector 7, Uttara, Dhaka");
  await dialog.getByRole("button", { name: "Save customer" }).click();
  await expect(dialog).toContainText("already exists");
  await page.screenshot({ path: `${DIR}/02-create-customer.png` });

  await dialog.getByLabel("Phone number").fill("01911000003");
  await dialog.getByRole("button", { name: "Save customer" }).click();
  await expect(page.getByTestId("selected-customer")).toContainText("Karim Ahmed");
  await page.screenshot({ path: `${DIR}/03-order-ready.png`, fullPage: true });

  await page.getByRole("button", { name: "Add product" }).click();
  await fillLine(page, 3, "27-inch IPS Monitor", 3);
  await page.getByRole("button", { name: "Save order" }).click();
  await expect(line(page, 3)).toContainText("Only 2 in stock.");
  await page.screenshot({ path: `${DIR}/04-stock-check.png`, fullPage: true });

  await page.getByRole("button", { name: "Remove line 3" }).click();
  await page.getByRole("button", { name: "Save order" }).click();
  await expect(page.getByRole("status")).toContainText("#ORD-1001");
  await page.screenshot({ path: `${DIR}/05-order-saved.png`, fullPage: true });
});

test("order list", async ({ page, request }) => {
  const orders = [
    { customerId: 1, items: [{ productId: 1, quantity: 2 }], paymentStatus: "PAID", paymentMethod: "CASH" },
    {
      customerId: 2,
      items: [{ productId: 4, quantity: 3 }, { productId: 1, quantity: 1 }, { productId: 2, quantity: 1 }],
      paymentStatus: "PARTIAL",
      paymentMethod: "BKASH",
      paidAmount: 5000,
    },
    { customerId: 1, items: [{ productId: 3, quantity: 1 }], paymentStatus: "DUE", paymentMethod: "BANK_TRANSFER" },
    { customerId: 2, items: [{ productId: 2, quantity: 2 }], paymentStatus: "PAID", paymentMethod: "POS_CARD" },
  ];
  for (const data of orders) {
    expect((await request.post("/api/orders", { data })).status()).toBe(201);
  }
  const rows = page.getByRole("row", { name: /#ORD-/ });
  await page.goto("/orders");
  await expect(rows).toHaveCount(4);
  await page.screenshot({ path: `${DIR}/06-all-orders.png`, fullPage: true });

  await page.getByRole("searchbox", { name: "Search orders" }).fill("nusrat");
  await page.getByLabel("Payment status").selectOption({ label: "Partial" });
  await expect(rows).toHaveCount(1);
  await page.screenshot({ path: `${DIR}/07-search-and-filter.png` });
});

test("phone screens", async ({ page, request }) => {
  await request.post("/api/orders", {
    data: {
      customerId: 1,
      items: [{ productId: 1, quantity: 2 }, { productId: 4, quantity: 1 }],
      paymentStatus: "PARTIAL",
      paymentMethod: "NAGAD",
      paidAmount: 1000,
    },
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await selectCustomer(page, "rahim", "Rahim Uddin");
  await fillLine(page, 1, "Wireless Mouse", 2);
  await page.screenshot({ path: `${DIR}/08-phone-new-order.png`, fullPage: true });
  await page.goto("/orders");
  await expect(page.getByRole("row", { name: /#ORD-/ })).toHaveCount(1);
  await page.screenshot({ path: `${DIR}/09-phone-all-orders.png`, fullPage: true });
});
