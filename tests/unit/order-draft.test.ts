import { describe, expect, it } from "vitest";
import {
  createDraft,
  draftReducer,
  evaluateDraft,
  type OrderDraft,
} from "@/lib/order-draft";
import type { Customer, Product } from "@/lib/types";

const products: Product[] = [
  { id: 1, sku: "A", title: "Mouse", unitPrice: 850, stock: 10 },
  { id: 2, sku: "B", title: "Hub", unitPrice: 2250.5, stock: 2 },
];
const customer: Customer = { id: 7, name: "Rahim", phone: "01711000001", address: "Dhaka" };

function draftWith(overrides: Partial<OrderDraft> = {}): OrderDraft {
  return {
    ...createDraft(),
    customer,
    lines: [{ key: "l1", productId: 1, quantity: "2" }],
    ...overrides,
  };
}

describe("draftReducer", () => {
  it("selecting a customer keeps every other value in the form", () => {
    const before = draftWith({ customer: null, paymentStatus: "PARTIAL", paymentMethod: "BKASH", paidAmount: "500" });
    const after = draftReducer(before, { type: "customerSelected", customer });
    expect(after).toEqual({ ...before, customer });
  });

  it("adds an empty line and removes the chosen one", () => {
    const added = draftReducer(draftWith(), { type: "lineAdded" });
    expect(added.lines).toHaveLength(2);
    expect(added.lines[1]).toMatchObject({ productId: null, quantity: "1" });
    const removed = draftReducer(added, { type: "lineRemoved", key: "l1" });
    expect(removed.lines).toEqual([added.lines[1]]);
  });

  it("always keeps at least one line", () => {
    const after = draftReducer(draftWith(), { type: "lineRemoved", key: "l1" });
    expect(after.lines).toHaveLength(1);
    expect(after.lines[0]).toMatchObject({ productId: null, quantity: "1" });
  });

  it("changes only the edited line", () => {
    const draft = draftWith({
      lines: [
        { key: "l1", productId: 1, quantity: "1" },
        { key: "l2", productId: null, quantity: "1" },
      ],
    });
    const after = draftReducer(draft, { type: "lineChanged", key: "l2", patch: { productId: 2, quantity: "2" } });
    expect(after.lines).toEqual([draft.lines[0], { key: "l2", productId: 2, quantity: "2" }]);
  });

  it("updates the payment fields", () => {
    const after = draftReducer(draftWith(), {
      type: "paymentChanged",
      patch: { paymentStatus: "PARTIAL", paidAmount: "100" },
    });
    expect(after).toMatchObject({ paymentStatus: "PARTIAL", paidAmount: "100" });
  });

  it("resets to an empty form", () => {
    expect(draftReducer(draftWith(), { type: "reset" })).toMatchObject({ customer: null, paidAmount: "" });
  });
});

describe("evaluateDraft", () => {
  it("adds up the line subtotals", () => {
    const result = evaluateDraft(
      draftWith({
        lines: [
          { key: "l1", productId: 1, quantity: "2" },
          { key: "l2", productId: 2, quantity: "2" },
        ],
      }),
      products,
    );
    expect(result.lines.map((line) => line.subtotal)).toEqual([1700, 4501]);
    expect(result.total).toBe(6201);
    expect(result.totalQuantity).toBe(4);
    expect(result.payload).toEqual({
      customerId: 7,
      items: [
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: 2 },
      ],
      paymentStatus: "PAID",
      paymentMethod: "CASH",
      paidAmount: 6201,
    });
  });

  it("blocks a quantity above the available stock", () => {
    const result = evaluateDraft(draftWith({ lines: [{ key: "l1", productId: 2, quantity: "3" }] }), products);
    expect(result.lines[0]?.error).toBe("Only 2 in stock.");
    expect(result.payload).toBeNull();
  });

  it("accepts a quantity equal to the available stock", () => {
    const result = evaluateDraft(draftWith({ lines: [{ key: "l1", productId: 2, quantity: "2" }] }), products);
    expect(result.lines[0]?.error).toBeNull();
    expect(result.payload).not.toBeNull();
  });

  it.each(["", "0", "-1", "1.5", "abc", "1e1"])("blocks the quantity %j", (quantity) => {
    const result = evaluateDraft(draftWith({ lines: [{ key: "l1", productId: 1, quantity }] }), products);
    expect(result.lines[0]?.error).toBe("Enter a whole number, 1 or more.");
    expect(result.payload).toBeNull();
  });

  it("calculates the due amount for a partial payment", () => {
    const result = evaluateDraft(draftWith({ paymentStatus: "PARTIAL", paidAmount: "700.50" }), products);
    expect(result).toMatchObject({ total: 1700, paid: 700.5, due: 999.5, paymentError: null });
  });

  it.each(["", "0", "1700", "1701", "10.555", "abc"])("blocks the partial amount %j", (paidAmount) => {
    const result = evaluateDraft(draftWith({ paymentStatus: "PARTIAL", paidAmount }), products);
    expect(result.paymentError).not.toBeNull();
    expect(result.payload).toBeNull();
  });

  it.each(["1,200", "abc", "10.555"])("explains how to write the amount %j", (paidAmount) => {
    const result = evaluateDraft(draftWith({ paymentStatus: "PARTIAL", paidAmount }), products);
    expect(result.paymentError).toBe("Enter the paid amount as a plain number, for example 1200.50.");
    expect(result.problems).toEqual([result.paymentError]);
  });

  it("shows the whole total as due when unpaid", () => {
    const result = evaluateDraft(draftWith({ paymentStatus: "DUE", paidAmount: "500" }), products);
    expect(result).toMatchObject({ paid: 0, due: 1700, paymentError: null });
  });

  it("cannot be submitted without a customer or a product", () => {
    expect(evaluateDraft(draftWith({ customer: null }), products).payload).toBeNull();
    expect(evaluateDraft(createDraft(), products).payload).toBeNull();
  });

  it("lists what is still missing, line by line", () => {
    const draft = draftWith({
      customer: null,
      lines: [
        { key: "l1", productId: 2, quantity: "3" },
        { key: "l2", productId: null, quantity: "1" },
      ],
    });
    expect(evaluateDraft(draft, products).problems).toEqual([
      "Select a customer.",
      "Line 1: Only 2 in stock.",
      "Line 2: Choose a product.",
    ]);
    expect(evaluateDraft(draftWith(), products).problems).toEqual([]);
    expect(evaluateDraft(draftWith({ paymentStatus: "PARTIAL" }), products).problems).toHaveLength(1);
  });
});
