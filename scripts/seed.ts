import { seed, withClient } from "./lib/database";
import { adminDatabaseUrl } from "./lib/env";

async function main(): Promise<void> {
  const added = await withClient(adminDatabaseUrl(), seed);
  console.log(`Seed done: ${added.products} products and ${added.customers} customers added.`);
}

main().catch((error: unknown) => {
  console.error("Seed failed:", error);
  process.exitCode = 1;
});
