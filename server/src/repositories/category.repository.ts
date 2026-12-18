import type { Knex } from 'knex';
import type { CategoryDTO } from '../types/dto';

const TOP_SKILLS = 3;

export interface CategoryInput {
  name?: string;
  slug?: string;
  description?: string;
  icon?: string;
}

export function createCategoryRepository(db: Knex) {
  return {
    async exists(id: number): Promise<boolean> {
      return Boolean(await db('categories').where({ id }).first('id'));
    },

    async findAllWithCounts(): Promise<CategoryDTO[]> {
      return withCounts().orderBy('c.name');
    },

    async findById(id: number): Promise<CategoryDTO | undefined> {
      return withCounts().where('c.id', id).first();
    },

    async create(input: Required<CategoryInput>): Promise<number> {
      const [row] = await db('categories').insert(input).returning('id');
      return row.id;
    },

    async update(id: number, input: CategoryInput): Promise<boolean> {
      return (await db('categories').where({ id }).update(input)) > 0;
    },

    async remove(id: number): Promise<boolean> {
      return (await db('categories').where({ id }).delete()) > 0;
    },

    /** Counts every freelancer in the category, hidden ones included. */
    async countFreelancers(id: number): Promise<number> {
      const row = await db('freelancers').where({ category_id: id }).count<{ n: string }>('id as n').first();
      return Number(row?.n ?? 0);
    },
  };

  /**
   * Categories with marketplace stats over visible freelancers only. Each stat is its own
   * lateral subquery so the joins never multiply rows (reviews x skills).
   */
  function withCounts() {
    const visibleIn = 'f.category_id = c.id and f.is_hidden = false';
    return db('categories as c')
      .joinRaw(
        `cross join lateral (
           select count(*)::int as freelancer_count, min(f.hourly_rate)::float8 as starting_rate
           from freelancers f where ${visibleIn}
         ) fs`,
      )
      .joinRaw(
        `cross join lateral (
           select count(r.id)::int as review_count, round(avg(r.rating), 1)::float8 as avg_rating
           from reviews r join freelancers f on f.id = r.freelancer_id where ${visibleIn}
         ) rs`,
      )
      .joinRaw(
        `cross join lateral (
           select coalesce(array_agg(t.name::text order by t.n desc, t.name), '{}'::text[]) as top_skills
           from (
             select s.name, count(*) as n
             from freelancer_skills fsk
             join skills s on s.id = fsk.skill_id
             join freelancers f on f.id = fsk.freelancer_id
             where ${visibleIn}
             group by s.name
             order by n desc, s.name
             limit ${TOP_SKILLS}
           ) t
         ) ts`,
      )
      .select('c.id', 'c.name', 'c.slug', 'c.description', 'c.icon')
      .select({
        freelancerCount: 'fs.freelancer_count',
        startingRate: 'fs.starting_rate',
        reviewCount: 'rs.review_count',
        avgRating: 'rs.avg_rating',
        topSkills: 'ts.top_skills',
      });
  }
}

export type CategoryRepository = ReturnType<typeof createCategoryRepository>;
