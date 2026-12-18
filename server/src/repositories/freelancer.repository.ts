import type { Knex } from 'knex';
import type { FreelancerSort } from '../validators/freelancer.validators';
import type { FreelancerProfileDTO, FreelancerSummaryDTO, ReviewDTO, ServiceDTO } from '../types/dto';

export interface SearchParams {
  tsQuery: string | null;
  categorySlug?: string;
  sort: FreelancerSort;
  limit: number;
  offset: number;
  includeHidden?: boolean;
}

export interface ProfilePatch {
  title?: string;
  bio?: string;
  hourlyRate?: number;
  location?: string;
  languages?: string[];
  isAvailable?: boolean;
  categoryId?: number;
  avatarUrl?: string;
}

export interface FreelancerBasic {
  id: string;
  slug: string;
  userId: string;
  isHidden: boolean;
}

/** Profile plus the owner's user id, which the service needs for access checks and never returns. */
export type FreelancerProfileRecord = FreelancerProfileDTO & { userId: string };

type Row = Record<string, unknown>;

const toNumberOrNull = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));

function toSummary(row: Row): FreelancerSummaryDTO {
  return {
    id: row.id as string,
    slug: row.slug as string,
    fullName: row.fullName as string,
    title: row.title as string,
    avatarUrl: row.avatarUrl as string,
    location: row.location as string,
    hourlyRate: Number(row.hourlyRate),
    isAvailable: row.isAvailable as boolean,
    category: row.category as FreelancerSummaryDTO['category'],
    skills: row.skills as string[],
    rating: toNumberOrNull(row.rating),
    reviewCount: Number(row.reviewCount),
  };
}

export function createFreelancerRepository(db: Knex) {
  /** Shared FROM/JOIN/columns for every freelancer read. Ratings and skills come from subqueries: no N+1. */
  function baseQuery(): Knex.QueryBuilder {
    return db('freelancers as f')
      .join('users as u', 'u.id', 'f.user_id')
      .join('categories as c', 'c.id', 'f.category_id')
      .joinRaw(
        `left join lateral (
           select round(avg(r.rating)::numeric, 1) as rating, count(*)::int as review_count
           from reviews r where r.freelancer_id = f.id
         ) rs on true`,
      )
      .select(
        'f.id',
        'f.slug',
        'u.full_name as fullName',
        'f.title',
        'f.avatar_url as avatarUrl',
        'f.location',
        'f.hourly_rate as hourlyRate',
        'f.is_available as isAvailable',
        db.raw(`json_build_object('id', c.id, 'name', c.name, 'slug', c.slug) as category`),
        db.raw(
          `coalesce((select array_agg(s.name::text order by s.name)
                     from freelancer_skills fs join skills s on s.id = fs.skill_id
                     where fs.freelancer_id = f.id), '{}') as skills`,
        ),
        'rs.rating',
        'rs.review_count as reviewCount',
      );
  }

  function applyFilters(qb: Knex.QueryBuilder, p: SearchParams): Knex.QueryBuilder {
    if (!p.includeHidden) qb.where('f.is_hidden', false);
    if (p.tsQuery) qb.whereRaw(`f.search_vector @@ to_tsquery('simple', ?)`, [p.tsQuery]);
    if (p.categorySlug) qb.where('c.slug', p.categorySlug);
    return qb;
  }

  function applySort(qb: Knex.QueryBuilder, p: SearchParams): Knex.QueryBuilder {
    switch (p.sort) {
      case 'relevance':
        if (p.tsQuery) {
          qb.orderByRaw(`ts_rank(f.search_vector, to_tsquery('simple', ?)) desc`, [p.tsQuery]);
        }
        qb.orderByRaw('rs.rating desc nulls last');
        break;
      case 'rating':
        qb.orderByRaw('rs.rating desc nulls last').orderBy('rs.review_count', 'desc');
        break;
      case 'rate_asc':
        qb.orderBy('f.hourly_rate', 'asc');
        break;
      case 'rate_desc':
        qb.orderBy('f.hourly_rate', 'desc');
        break;
    }
    return qb.orderBy('f.id'); // stable tie-break so pages never overlap
  }

  return {
    async slugsLike(base: string): Promise<string[]> {
      const rows = await db('freelancers')
        .where('slug', base)
        .orWhere('slug', 'like', `${base}-%`)
        .pluck('slug');
      return rows;
    },

    async createProfile(input: {
      userId: string;
      slug: string;
      title: string;
      categoryId: number;
      avatarUrl: string;
      location: string;
      hourlyRate: number;
    }): Promise<{ id: string; slug: string }> {
      const [row] = await db('freelancers')
        .insert({
          user_id: input.userId,
          slug: input.slug,
          title: input.title,
          category_id: input.categoryId,
          avatar_url: input.avatarUrl,
          location: input.location,
          hourly_rate: input.hourlyRate,
        })
        .returning(['id', 'slug']);
      return row;
    },

    /** Minimal record for access checks. */
    async findBasicById(id: string): Promise<FreelancerBasic | undefined> {
      return db('freelancers').where({ id }).first('id', 'slug', 'user_id as userId', 'is_hidden as isHidden');
    },

    async findBasicBySlug(slug: string): Promise<FreelancerBasic | undefined> {
      return db('freelancers').where({ slug }).first('id', 'slug', 'user_id as userId', 'is_hidden as isHidden');
    },

    async findSavedByUser(userId: string): Promise<FreelancerSummaryDTO[]> {
      const rows = await baseQuery()
        .join('saved_freelancers as sf', 'sf.freelancer_id', 'f.id')
        .where('sf.user_id', userId)
        .where('f.is_hidden', false)
        .orderBy('sf.created_at', 'desc');
      return rows.map(toSummary);
    },

    async findBasicByUserId(userId: string): Promise<FreelancerBasic | undefined> {
      return db('freelancers').where({ user_id: userId }).first('id', 'slug', 'user_id as userId', 'is_hidden as isHidden');
    },

    async updateProfile(id: string, patch: ProfilePatch): Promise<void> {
      await db('freelancers').where({ id }).update({
        title: patch.title,
        bio: patch.bio,
        hourly_rate: patch.hourlyRate,
        location: patch.location,
        languages: patch.languages,
        is_available: patch.isAvailable,
        category_id: patch.categoryId,
        avatar_url: patch.avatarUrl,
      });
    },

    /** Admin listing: includes hidden freelancers and their isHidden flag. */
    async searchAll(p: { tsQuery: string | null; limit: number; offset: number }): Promise<{
      rows: (FreelancerSummaryDTO & { isHidden: boolean })[];
      total: number;
    }> {
      const params: SearchParams = { ...p, sort: p.tsQuery ? 'relevance' : 'rating', includeHidden: true };
      const countQuery = applyFilters(db('freelancers as f').join('categories as c', 'c.id', 'f.category_id'), params)
        .count<{ n: string }[]>('f.id as n');
      const rowsQuery = applySort(applyFilters(baseQuery().select('f.is_hidden as isHidden'), params), params)
        .limit(p.limit)
        .offset(p.offset);
      const [rows, [countRow]] = await Promise.all([rowsQuery, countQuery]);
      return {
        rows: rows.map((r: Row) => ({ ...toSummary(r), isHidden: r.isHidden as boolean })),
        total: Number(countRow?.n ?? 0),
      };
    },

    async setHidden(id: string, isHidden: boolean): Promise<boolean> {
      return (await db('freelancers').where({ id }).update({ is_hidden: isHidden })) > 0;
    },

    async findSlugByUserId(userId: string): Promise<string | null> {
      const row = await db('freelancers').where({ user_id: userId }).first('slug');
      return row?.slug ?? null;
    },

    async search(p: SearchParams): Promise<{ rows: FreelancerSummaryDTO[]; total: number }> {
      const countQuery = applyFilters(
        db('freelancers as f').join('categories as c', 'c.id', 'f.category_id'),
        p,
      ).count<{ n: string }[]>('f.id as n');
      const rowsQuery = applySort(applyFilters(baseQuery(), p), p).limit(p.limit).offset(p.offset);

      const [rows, [countRow]] = await Promise.all([rowsQuery, countQuery]);
      return { rows: rows.map(toSummary), total: Number(countRow?.n ?? 0) };
    },

    async findProfileBySlug(slug: string): Promise<FreelancerProfileRecord | null> {
      const row: Row | undefined = await baseQuery()
        .select('f.bio', 'f.languages', 'f.is_hidden as isHidden', 'f.user_id as userId', 'u.created_at as memberSince')
        .where('f.slug', slug)
        .first();
      if (!row) return null;
      const freelancerId = row.id as string;

      const [services, reviews] = await Promise.all([
        db('services')
          .where({ freelancer_id: freelancerId })
          .orderBy('price')
          .select('id', 'title', 'description', 'price', 'delivery_days as deliveryDays'),
        db('reviews as r')
          .join('users as u', 'u.id', 'r.client_id')
          .where('r.freelancer_id', freelancerId)
          .orderBy('r.created_at', 'desc')
          .select('r.id', 'r.rating', 'r.comment', 'r.created_at as createdAt', 'u.id as reviewerId', 'u.full_name as reviewerName'),
      ]);

      return {
        ...toSummary(row),
        bio: row.bio as string,
        languages: row.languages as string[],
        memberSince: (row.memberSince as Date).toISOString(),
        isHidden: row.isHidden as boolean,
        userId: row.userId as string,
        services: services.map(
          (s): ServiceDTO => ({ ...s, price: Number(s.price), deliveryDays: Number(s.deliveryDays) }),
        ),
        reviews: reviews.map(
          (r): ReviewDTO => ({
            id: r.id,
            rating: r.rating,
            comment: r.comment,
            createdAt: new Date(r.createdAt).toISOString(),
            reviewer: { id: r.reviewerId, fullName: r.reviewerName },
          }),
        ),
      };
    },
  };
}

export type FreelancerRepository = ReturnType<typeof createFreelancerRepository>;
