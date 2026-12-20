import { migrate, resetData, withClient } from "./lib/database";
import { requireDatabaseUrl } from "./lib/env";

async function main(): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    throw new Error("db:reset deletes all data and is blocked when NODE_ENV=production.");
  }
  await withClient(requireDatabaseUrl(), async (client) => {
    await migrate(client);
    await resetData(client);
  });
  console.log("All data deleted and the sample data restored.");
}

main().catch((error: unknown) => {
  console.error("Reset failed:", error);
  process.exitCode = 1;
});
