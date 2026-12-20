import { describe, expect, it } from "vitest";
import { getPool, withTransaction } from "@/server/db";
import { resetDatabaseBeforeEach } from "./helpers";

resetDatabaseBeforeEach();

describe("database timeouts", () => {
  it("limit how long a transaction waits", async () => {
    const timeouts = await withTransaction(async (client) => {
      const lock = await client.query<{ lock_timeout: string }>("SHOW lock_timeout");
      const statement = await client.query<{ statement_timeout: string }>("SHOW statement_timeout");
      return { ...lock.rows[0], ...statement.rows[0] };
    });
    expect(timeouts).toEqual({ lock_timeout: "5s", statement_timeout: "15s" });
  });

  it("are not sent when connecting, because connection poolers ignore or refuse them there", async () => {
    const { rows } = await getPool().query<{ lock_timeout: string }>("SHOW lock_timeout");
    expect(rows).toEqual([{ lock_timeout: "0" }]);
  });
});
