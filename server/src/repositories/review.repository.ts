import type { Knex } from 'knex';
import type { ReviewDTO } from '../types/dto';

export function createReviewRepository(db: Knex) {
  return {
    async create(input: { freelancerId: string; clientId: string; rating: number; comment: string }): Promise<ReviewDTO> {
      const [row] = await db('reviews')
        .insert({
          freelancer_id: input.freelancerId,
          client_id: input.clientId,
          rating: input.rating,
          comment: input.comment,
        })
        .returning(['id', 'rating', 'comment', 'created_at']);
      const reviewer = await db('users').where({ id: input.clientId }).first('id', 'full_name');
      return {
        id: row.id,
        rating: row.rating,
        comment: row.comment,
        createdAt: new Date(row.created_at).toISOString(),
        reviewer: { id: reviewer.id, fullName: reviewer.full_name },
      };
    },

    /** Returns true when a review was deleted. */
    async remove(id: string): Promise<boolean> {
      return (await db('reviews').where({ id }).delete()) > 0;
    },
  };
}

export type ReviewRepository = ReturnType<typeof createReviewRepository>;
