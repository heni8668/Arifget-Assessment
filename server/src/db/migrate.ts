/* Small CLI around the migrator: `latest`, `rollback` (all) or `seed`. */
import { db } from '../config/db';
import { logger } from '../utils/logger';
import { migrateLatest, rollbackAll, runSeeds } from './migrator';

const commands = {
  latest: migrateLatest,
  rollback: rollbackAll,
  seed: runSeeds,
} as const;

async function main(): Promise<void> {
  const name = process.argv[2] as keyof typeof commands | undefined;
  const command = name ? commands[name] : undefined;
  if (!command) {
    logger.error(`Usage: migrate <${Object.keys(commands).join('|')}>`);
    process.exitCode = 1;
    return;
  }
  const files = await command(db);
  logger.info({ files }, `${name}: ${files.length} file(s)`);
}

main()
  .catch((err) => {
    logger.error({ err }, 'Database command failed');
    process.exitCode = 1;
  })
  .finally(() => db.destroy());
