import path from 'node:path';
import { createMigrationSource } from '../../src/db/migrator';

describe('migration source', () => {
  const source = createMigrationSource(path.join(__dirname, '../../src/db/migrations'), '.ts');

  it('names migrations without a file extension, so .ts (dev) and .js (build) runs share history', async () => {
    const migrations = await source.getMigrations([]);
    const names = migrations.map((m) => source.getMigrationName(m));
    expect(names[0]).toBe('001_extensions_and_users');
    expect(names.every((n) => !/\.(ts|js)$/.test(n))).toBe(true);
    expect(names).toEqual([...names].sort());
  });

  it('loads a migration module with up and down', async () => {
    const [first] = await source.getMigrations([]);
    const migration = await source.getMigration(first!);
    expect(typeof migration.up).toBe('function');
    expect(typeof migration.down).toBe('function');
  });
});
