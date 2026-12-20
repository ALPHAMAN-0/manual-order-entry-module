import { ensureDatabase, migrate, withClient } from "../scripts/lib/database";
import { databaseUrlFor } from "../scripts/lib/env";

export default async function setup(): Promise<void> {
  const url = databaseUrlFor("e2e");
  await ensureDatabase(url);
  await withClient(url, migrate);
}
