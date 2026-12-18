import type { Knex } from 'knex';

/**
 * Full-text search: one weighted tsvector per freelancer.
 *   A = name + title, B = skills, C = bio.
 * The 'simple' config skips stemming so prefix queries ("reac:*") behave predictably.
 */
export async function up(knex: Knex): Promise<void> {
  await knex.raw(`
    create or replace function refresh_freelancer_search_vector(fid uuid) returns void
    language sql as $$
      update freelancers f set search_vector =
          setweight(to_tsvector('simple', coalesce(u.full_name, '') || ' ' || coalesce(f.title, '')), 'A')
        || setweight(to_tsvector('simple', coalesce((
             select string_agg(s.name::text, ' ')
             from freelancer_skills fs join skills s on s.id = fs.skill_id
             where fs.freelancer_id = f.id
           ), '')), 'B')
        || setweight(to_tsvector('simple', coalesce(f.bio, '')), 'C')
      from users u
      where u.id = f.user_id and f.id = fid;
    $$;

    create or replace function trg_freelancers_search() returns trigger language plpgsql as $$
    begin
      perform refresh_freelancer_search_vector(new.id);
      return null;
    end $$;

    create or replace function trg_freelancer_skills_search() returns trigger language plpgsql as $$
    begin
      perform refresh_freelancer_search_vector(coalesce(new.freelancer_id, old.freelancer_id));
      return null;
    end $$;

    create or replace function trg_users_search() returns trigger language plpgsql as $$
    begin
      perform refresh_freelancer_search_vector(f.id) from freelancers f where f.user_id = new.id;
      return null;
    end $$;

    -- "update of" lists only source columns, so writing search_vector never re-fires the trigger.
    create trigger freelancers_search_refresh
      after insert or update of title, bio, user_id on freelancers
      for each row execute function trg_freelancers_search();

    create trigger freelancer_skills_search_refresh
      after insert or delete on freelancer_skills
      for each row execute function trg_freelancer_skills_search();

    create trigger users_search_refresh
      after update of full_name on users
      for each row execute function trg_users_search();

    create index freelancers_search_idx on freelancers using gin (search_vector);
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(`
    drop index if exists freelancers_search_idx;
    drop trigger if exists users_search_refresh on users;
    drop trigger if exists freelancer_skills_search_refresh on freelancer_skills;
    drop trigger if exists freelancers_search_refresh on freelancers;
    drop function if exists trg_users_search();
    drop function if exists trg_freelancer_skills_search();
    drop function if exists trg_freelancers_search();
    drop function if exists refresh_freelancer_search_vector(uuid);
  `);
}
