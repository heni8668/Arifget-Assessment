import type { Knex } from 'knex';
import type { FeaturedReviewDTO, ReviewDTO } from '../types/dto';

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

    /** Each visible freelancer's best (then newest) review, best-rated first: one per freelancer. */
    async findFeatured(limit: number): Promise<FeaturedReviewDTO[]> {
      const rows = await db
        .with('best', (qb) =>
          qb
            .from('reviews')
            .select('*')
            .select(db.raw('row_number() over (partition by freelancer_id order by rating desc, created_at desc) as rank')),
        )
        .from('best as r')
        .where('r.rank', 1)
        .join('freelancers as f', 'f.id', 'r.freelancer_id')
        .join('users as fu', 'fu.id', 'f.user_id')
        .join('users as cu', 'cu.id', 'r.client_id')
        .where('f.is_hidden', false)
        .orderBy([
          { column: 'r.rating', order: 'desc' },
          { column: 'r.created_at', order: 'desc' },
        ])
        .limit(limit)
        .select(
          'r.id',
          'r.rating',
          'r.comment',
          'r.created_at',
          'cu.full_name as reviewer_name',
          'f.slug',
          'fu.full_name as freelancer_name',
          'f.title',
          'f.avatar_url',
        );
      return rows.map((row) => ({
        id: row.id,
        rating: row.rating,
        comment: row.comment,
        createdAt: new Date(row.created_at).toISOString(),
        reviewer: { fullName: row.reviewer_name },
        freelancer: { slug: row.slug, fullName: row.freelancer_name, title: row.title, avatarUrl: row.avatar_url },
      }));
    },

    /** Returns true when a review was deleted. */
    async remove(id: string): Promise<boolean> {
      return (await db('reviews').where({ id }).delete()) > 0;
    },
  };
}

export type ReviewRepository = ReturnType<typeof createReviewRepository>;
