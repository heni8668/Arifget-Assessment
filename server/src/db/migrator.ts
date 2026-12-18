import path from 'node:path';
import type { Knex } from 'knex';

// Running from TypeScript source (tsx, jest) loads .ts files; the compiled build loads .js.
const extension = path.extname(__filename);

const migrationConfig: Knex.MigratorConfig = {
  directory: path.join(__dirname, 'migrations'),
  loadExtensions: [extension],
  tableName: 'knex_migrations',
};

const seedConfig: Knex.SeederConfig = {
  directory: path.join(__dirname, 'seeds'),
  loadExtensions: [extension],
  recursive: false,
};

export async function migrateLatest(db: Knex): Promise<string[]> {
  const [, applied] = await db.migrate.latest(migrationConfig);
  return applied;
}

export async function rollbackAll(db: Knex): Promise<string[]> {
  const [, reverted] = await db.migrate.rollback(migrationConfig, true);
  return reverted;
}

export async function runSeeds(db: Knex): Promise<string[]> {
  const [files] = await db.seed.run(seedConfig);
  return files;
}
