import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.raw('create extension if not exists pgcrypto');
  await knex.raw('create extension if not exists citext');
  await knex.raw(`create type user_role as enum ('client', 'freelancer', 'admin')`);

  await knex.raw(`
    create or replace function set_updated_at() returns trigger language plpgsql as $$
    begin
      new.updated_at = now();
      return new;
    end $$;
  `);

  await knex.raw(`
    create table users (
      id            uuid primary key default gen_random_uuid(),
      email         citext not null unique,
      password_hash text not null,
      role          user_role not null,
      full_name     text not null,
      is_active     boolean not null default true,
      created_at    timestamptz not null default now(),
      updated_at    timestamptz not null default now()
    );
    create trigger users_set_updated_at before update on users
      for each row execute function set_updated_at();
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw('drop table if exists users');
  await knex.raw('drop function if exists set_updated_at()');
  await knex.raw('drop type if exists user_role');
}
