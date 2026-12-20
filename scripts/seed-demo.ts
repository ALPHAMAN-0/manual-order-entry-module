import { withClient } from "./lib/database";
import { seedDemo } from "./lib/demo";
import { adminDatabaseUrl } from "./lib/env";

async function main(): Promise<void> {
  const url = adminDatabaseUrl();
  console.log(`Adding demo data to ${new URL(url).hostname}`);
  const added = await withClient(url, seedDemo);
  console.log(
    `Demo data done: ${added.products} products, ${added.customers} customers and ${added.orders} orders added.`,
  );
}

main().catch((error: unknown) => {
  console.error("Adding demo data failed:", error);
  process.exitCode = 1;
});
