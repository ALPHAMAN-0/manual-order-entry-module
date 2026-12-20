import { describe, expect, it } from "vitest";
import { settlePayment } from "@/lib/payment";

const total = 100_000;

describe("settlePayment", () => {
  describe("full pay", () => {
    it("sets paid to the total and due to zero", () => {
      expect(settlePayment({ status: "PAID", totalPaisa: total })).toEqual({
        ok: true,
        paidPaisa: total,
        duePaisa: 0,
      });
    });

    it("rejects a paid amount that differs from the total", () => {
      expect(settlePayment({ status: "PAID", totalPaisa: total, paidPaisa: total - 1 }).ok).toBe(false);
      expect(settlePayment({ status: "PAID", totalPaisa: total, paidPaisa: total }).ok).toBe(true);
    });
  });

  describe("partial pay", () => {
    it("sets due to the total minus the paid amount", () => {
      expect(settlePayment({ status: "PARTIAL", totalPaisa: total, paidPaisa: 30_000 })).toEqual({
        ok: true,
        paidPaisa: 30_000,
        duePaisa: 70_000,
      });
    });

    it.each([
      ["missing", undefined],
      ["zero", 0],
      ["negative", -1],
      ["equal to the total", total],
      ["above the total", total + 1],
    ])("rejects a paid amount that is %s", (_label, paidPaisa) => {
      expect(settlePayment({ status: "PARTIAL", totalPaisa: total, paidPaisa }).ok).toBe(false);
    });

    it.each([1, total - 1])("accepts the boundary amount %i", (paidPaisa) => {
      expect(settlePayment({ status: "PARTIAL", totalPaisa: total, paidPaisa }).ok).toBe(true);
    });
  });

  describe("due / unpaid", () => {
    it("sets paid to zero and due to the total", () => {
      expect(settlePayment({ status: "DUE", totalPaisa: total })).toEqual({
        ok: true,
        paidPaisa: 0,
        duePaisa: total,
      });
    });

    it("rejects any paid amount above zero", () => {
      expect(settlePayment({ status: "DUE", totalPaisa: total, paidPaisa: 1 }).ok).toBe(false);
    });
  });
});
