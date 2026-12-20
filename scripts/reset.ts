import { migrate, resetData, withClient } from "./lib/database";
import { adminDatabaseUrl, isLocalDatabase } from "./lib/env";

async function main(): Promise<void> {
  const url = adminDatabaseUrl();
  if (!isLocalDatabase(url)) {
    throw new Error("db:reset deletes all data, so it only runs on a database on this computer.");
  }
  await withClient(url, async (client) => {
    await migrate(client);
    await resetData(client);
  });
  console.log("All data deleted and the sample data restored.");
}

main().catch((error: unknown) => {
  console.error("Reset failed:", error);
  process.exitCode = 1;
});
