import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.raw(`
    create table categories (
      id          serial primary key,
      name        text not null unique,
      slug        text not null unique,
      description text not null,
      icon        text not null
    );

    create table freelancers (
      id           uuid primary key default gen_random_uuid(),
      user_id      uuid not null unique references users(id) on delete cascade,
      slug         text not null unique,
      title        text not null,
      bio          text not null default '',
      avatar_url   text not null,
      location     text not null,
      hourly_rate  numeric(10,2) not null check (hourly_rate > 0),
      is_available boolean not null default true,
      is_hidden    boolean not null default false,
      languages    text[] not null default '{}',
      category_id  int not null references categories(id) on delete restrict,
      search_vector tsvector,
      created_at   timestamptz not null default now(),
      updated_at   timestamptz not null default now()
    );
    create index freelancers_category_visible_idx on freelancers (category_id) where not is_hidden;
    create trigger freelancers_set_updated_at before update on freelancers
      for each row execute function set_updated_at();

    create table skills (
      id   serial primary key,
      name citext not null unique
    );

    create table freelancer_skills (
      freelancer_id uuid not null references freelancers(id) on delete cascade,
      skill_id      int  not null references skills(id) on delete cascade,
      primary key (freelancer_id, skill_id)
    );

    create table services (
      id            uuid primary key default gen_random_uuid(),
      freelancer_id uuid not null references freelancers(id) on delete cascade,
      title         text not null,
      description   text not null,
      price         numeric(10,2) not null check (price > 0),
      delivery_days int not null check (delivery_days > 0),
      created_at    timestamptz not null default now(),
      updated_at    timestamptz not null default now()
    );
    create index services_freelancer_idx on services (freelancer_id);
    create trigger services_set_updated_at before update on services
      for each row execute function set_updated_at();
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(`
    drop table if exists services;
    drop table if exists freelancer_skills;
    drop table if exists skills;
    drop table if exists freelancers;
    drop table if exists categories;
  `);
}
