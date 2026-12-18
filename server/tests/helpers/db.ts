import { db } from '../../src/config/db';
import { migrateLatest, rollbackAll, runSeeds } from '../../src/db/migrator';

/** Drop everything, migrate to latest and (optionally) load the demo seed. */
export async function resetTestDb({ seed = true }: { seed?: boolean } = {}): Promise<void> {
  await rollbackAll(db);
  await migrateLatest(db);
  if (seed) await runSeeds(db);
}

export async function closeTestDb(): Promise<void> {
  await db.destroy();
}

export { db };
