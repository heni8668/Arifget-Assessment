import type { Knex } from 'knex';

export function createSavedRepository(db: Knex) {
  return {
    async add(userId: string, freelancerId: string): Promise<void> {
      await db('saved_freelancers')
        .insert({ user_id: userId, freelancer_id: freelancerId })
        .onConflict(['user_id', 'freelancer_id'])
        .ignore();
    },

    async remove(userId: string, freelancerId: string): Promise<void> {
      await db('saved_freelancers').where({ user_id: userId, freelancer_id: freelancerId }).delete();
    },
  };
}

export type SavedRepository = ReturnType<typeof createSavedRepository>;
