import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.raw(`
    create table reviews (
      id            uuid primary key default gen_random_uuid(),
      freelancer_id uuid not null references freelancers(id) on delete cascade,
      client_id     uuid not null references users(id) on delete cascade,
      rating        smallint not null check (rating between 1 and 5),
      comment       text not null,
      created_at    timestamptz not null default now(),
      unique (client_id, freelancer_id)
    );
    create index reviews_freelancer_idx on reviews (freelancer_id);

    create table saved_freelancers (
      user_id       uuid not null references users(id) on delete cascade,
      freelancer_id uuid not null references freelancers(id) on delete cascade,
      created_at    timestamptz not null default now(),
      primary key (user_id, freelancer_id)
    );
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw('drop table if exists saved_freelancers; drop table if exists reviews;');
}
