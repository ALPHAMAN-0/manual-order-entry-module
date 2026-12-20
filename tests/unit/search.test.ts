import { describe, expect, it } from "vitest";
import { containsPattern, phoneDigits } from "@/lib/search";
import { normalizePhone } from "@/lib/phone";

describe("containsPattern", () => {
  it("wraps the text in wildcards", () => {
    expect(containsPattern("rahim")).toBe("%rahim%");
  });

  it("escapes characters that LIKE treats as wildcards", () => {
    expect(containsPattern("50%_a\\b")).toBe("%50\\%\\_a\\\\b%");
  });
});

describe("phoneDigits", () => {
  it.each([
    ["01711", "01711"],
    ["+880 1711-000", "01711000"],
    ["8801711", "01711"],
  ])("reads %s as a phone search", (text, expected) => {
    expect(phoneDigits(text)).toBe(expected);
  });

  it.each(["Rahim 2", "ORD-1001", "", "+"])("does not treat %j as a phone search", (text) => {
    expect(phoneDigits(text)).toBeNull();
  });
});

describe("normalizePhone", () => {
  it.each(["01711000001", "+8801711000001", "8801711000001", "+880 1711-000001", " 01711 000001 "])(
    "stores %s in one format",
    (phone) => {
      expect(normalizePhone(phone)).toBe("01711000001");
    },
  );

  it.each(["", "12345", "01211000001", "0171100000", "017110000011", "01711abc001"])(
    "rejects %j",
    (phone) => {
      expect(normalizePhone(phone)).toBeNull();
    },
  );
});
