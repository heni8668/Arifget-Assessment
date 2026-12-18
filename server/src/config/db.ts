import knex, { type Knex } from 'knex';
import { env } from './env';

export function createDb(connectionString: string = env.DATABASE_URL): Knex {
  return knex({
    client: 'pg',
    connection: connectionString,
    pool: { min: 0, max: env.DB_POOL_MAX },
  });
}

export const db: Knex = createDb();
