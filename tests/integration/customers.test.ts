import { describe, expect, it } from "vitest";
import { GET, POST } from "@/app/api/customers/route";
import { get, post, resetDatabaseBeforeEach } from "./helpers";

resetDatabaseBeforeEach();

const newCustomer = { name: "Karim Ahmed", phone: "01911000003", address: "Uttara, Dhaka" };

async function searchNames(search: string): Promise<string[]> {
  const response = await GET(get(`/api/customers?search=${encodeURIComponent(search)}`));
  expect(response.status).toBe(200);
  const body = await response.json();
  return body.data.map((customer: { name: string }) => customer.name);
}

describe("GET /api/customers", () => {
  it("lists all customers when there is no search text", async () => {
    expect(await searchNames("")).toEqual(["Nusrat Jahan", "Rahim Uddin"]);
  });

  it("searches by part of the name, ignoring case", async () => {
    expect(await searchNames("rAHIM")).toEqual(["Rahim Uddin"]);
  });

  it("searches by part of the phone number, with or without the country code", async () => {
    expect(await searchNames("0181100")).toEqual(["Nusrat Jahan"]);
    expect(await searchNames("+880 1811-000")).toEqual(["Nusrat Jahan"]);
  });

  it("treats wildcard characters and SQL as plain text", async () => {
    expect(await searchNames("%")).toEqual([]);
    expect(await searchNames("' OR 1=1 --")).toEqual([]);
  });

  it("returns 400 for search text that is too long", async () => {
    const response = await GET(get(`/api/customers?search=${"a".repeat(101)}`));
    expect(response.status).toBe(400);
  });
});

describe("POST /api/customers", () => {
  it("creates a customer and returns 201", async () => {
    const response = await POST(post("/api/customers", newCustomer));
    expect(response.status).toBe(201);
    expect((await response.json()).data).toMatchObject({ id: expect.any(Number), ...newCustomer });
    expect(await searchNames("Karim")).toEqual(["Karim Ahmed"]);
  });

  it("returns 409 for a phone number that is already used, in any format", async () => {
    for (const phone of ["01711000001", "+880 1711-000001"]) {
      const response = await POST(post("/api/customers", { ...newCustomer, phone }));
      expect(response.status).toBe(409);
      expect((await response.json()).error.code).toBe("DUPLICATE_PHONE");
    }
  });

  it("creates only one customer when the same phone is sent twice at once", async () => {
    const responses = await Promise.all([
      POST(post("/api/customers", newCustomer)),
      POST(post("/api/customers", newCustomer)),
    ]);
    expect(responses.map((response) => response.status).sort()).toEqual([201, 409]);
  });

  it("returns 400 with a message for each invalid field", async () => {
    const response = await POST(post("/api/customers", { name: "  ", phone: "123" }));
    expect(response.status).toBe(400);
    const { error } = await response.json();
    expect(error.code).toBe("VALIDATION_ERROR");
    expect(Object.keys(error.fields).sort()).toEqual(["address", "name", "phone"]);
  });

  it("returns 400 for a body that is not valid JSON", async () => {
    const response = await POST(post("/api/customers", "{not json"));
    expect(response.status).toBe(400);
    expect((await response.json()).error.code).toBe("INVALID_JSON");
  });

  it("returns 400 for text PostgreSQL cannot store", async () => {
    const response = await POST(post("/api/customers", { ...newCustomer, name: "a\u0000b" }));
    expect(response.status).toBe(400);
  });
});
