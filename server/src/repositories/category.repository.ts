import type { Knex } from 'knex';
import type { CategoryDTO } from '../types/dto';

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

  function withCounts() {
    return db('categories as c')
      .leftJoin('freelancers as f', function joinVisible() {
        this.on('f.category_id', '=', 'c.id').andOnVal('f.is_hidden', '=', false);
      })
      .groupBy('c.id')
      .select('c.id', 'c.name', 'c.slug', 'c.description', 'c.icon')
      .select(db.raw('count(f.id)::int as "freelancerCount"'));
  }
}

export type CategoryRepository = ReturnType<typeof createCategoryRepository>;
