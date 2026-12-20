import { migrate, withClient } from "./lib/database";
import { adminDatabaseUrl } from "./lib/env";

async function main(): Promise<void> {
  const applied = await withClient(adminDatabaseUrl(), migrate);
  console.log(applied.length ? `Applied: ${applied.join(", ")}` : "Database is already up to date.");
}

main().catch((error: unknown) => {
  console.error("Migration failed:", error);
  process.exitCode = 1;
});
