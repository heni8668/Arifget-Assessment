import { readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import type { Knex } from 'knex';

// Running from TypeScript source (tsx, jest) loads .ts files; the compiled build loads .js.
const extension = path.extname(__filename);

const load = createRequire(__filename);

/**
 * Records migrations by their base name ("001_extensions_and_users"), not their file name,
 * so a database migrated from source (.ts) and one migrated by the build (.js) share history.
 */
export function createMigrationSource(
  directory: string,
  ext: string,
): Knex.MigrationSource<string> {
  return {
    async getMigrations() {
      const files = await readdir(directory);
      return files.filter((file) => path.extname(file) === ext && !file.endsWith('.d.ts')).sort();
    },
    getMigrationName(file) {
      return path.basename(file, ext);
    },
    getMigration(file) {
      return Promise.resolve(load(path.join(directory, file)) as Knex.Migration);
    },
  };
}

const migrationConfig: Knex.MigratorConfig = {
  migrationSource: createMigrationSource(path.join(__dirname, 'migrations'), extension),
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
