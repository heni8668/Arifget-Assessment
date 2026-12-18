import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.raw(`
    create table refresh_tokens (
      id          uuid primary key default gen_random_uuid(),
      user_id     uuid not null references users(id) on delete cascade,
      family_id   uuid not null,
      token_hash  text not null unique,
      expires_at  timestamptz not null,
      revoked_at  timestamptz,
      replaced_by uuid references refresh_tokens(id) on delete set null,
      created_at  timestamptz not null default now()
    );
    create index refresh_tokens_user_idx on refresh_tokens (user_id);
    create index refresh_tokens_family_idx on refresh_tokens (family_id);
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw('drop table if exists refresh_tokens');
}
