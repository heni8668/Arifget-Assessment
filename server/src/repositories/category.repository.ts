import type { Knex } from 'knex';
import type { CategoryDTO } from '../types/dto';

export function createCategoryRepository(db: Knex) {
  return {
    async exists(id: number): Promise<boolean> {
      return Boolean(await db('categories').where({ id }).first('id'));
    },

    async findAllWithCounts(): Promise<CategoryDTO[]> {
      const rows = await db('categories as c')
        .leftJoin('freelancers as f', function joinVisible() {
          this.on('f.category_id', '=', 'c.id').andOnVal('f.is_hidden', '=', false);
        })
        .groupBy('c.id')
        .orderBy('c.name')
        .select('c.id', 'c.name', 'c.slug', 'c.description', 'c.icon')
        .select(db.raw('count(f.id)::int as "freelancerCount"'));
      return rows;
    },
  };
}

export type CategoryRepository = ReturnType<typeof createCategoryRepository>;
