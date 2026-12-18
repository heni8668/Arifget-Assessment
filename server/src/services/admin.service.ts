import type { Repositories } from '../container';
import type { CategoryDTO, FreelancerSummaryDTO } from '../types/dto';
import { ApiError } from '../utils/ApiError';
import { buildTsQuery } from '../utils/buildTsQuery';
import { offsetFor, toPageMeta, type PageMeta } from '../utils/pagination';
import { slugify } from '../utils/slugify';
import type { AdminListQuery, CreateCategoryInput, UpdateCategoryInput } from '../validators/admin.validators';
import type { ReviewService } from './review.service';

const PG_UNIQUE_VIOLATION = '23505';

function rethrowDuplicate(err: unknown): never {
  if ((err as { code?: string }).code === PG_UNIQUE_VIOLATION) {
    throw ApiError.conflict('A category with this name already exists');
  }
  throw err;
}

export function createAdminService({ repos, reviewService }: { repos: Repositories; reviewService: ReviewService }) {
  async function getCategory(id: number): Promise<CategoryDTO> {
    const category = await repos.categories.findById(id);
    if (!category) throw ApiError.notFound('Category');
    return category;
  }

  return {
    async createCategory(input: CreateCategoryInput): Promise<CategoryDTO> {
      try {
        const id = await repos.categories.create({ ...input, slug: slugify(input.name, 'category') });
        return await getCategory(id);
      } catch (err) {
        return rethrowDuplicate(err);
      }
    },

    /** The slug never changes, so existing links keep working after a rename. */
    async updateCategory(id: number, patch: UpdateCategoryInput): Promise<CategoryDTO> {
      try {
        if (!(await repos.categories.update(id, patch))) throw ApiError.notFound('Category');
      } catch (err) {
        rethrowDuplicate(err);
      }
      return getCategory(id);
    },

    async deleteCategory(id: number): Promise<void> {
      await getCategory(id);
      if ((await repos.categories.countFreelancers(id)) > 0) {
        throw ApiError.conflict('Category has freelancers; move them to another category first');
      }
      await repos.categories.remove(id);
    },

    async listFreelancers(
      query: AdminListQuery,
    ): Promise<{ data: (FreelancerSummaryDTO & { isHidden: boolean })[]; meta: PageMeta }> {
      const { rows, total } = await repos.freelancers.searchAll({
        tsQuery: buildTsQuery(query.q),
        limit: query.limit,
        offset: offsetFor(query.page, query.limit),
      });
      return { data: rows, meta: toPageMeta(query.page, query.limit, total) };
    },

    async setHidden(freelancerId: string, isHidden: boolean): Promise<{ id: string; isHidden: boolean }> {
      if (!(await repos.freelancers.setHidden(freelancerId, isHidden))) throw ApiError.notFound('Freelancer');
      return { id: freelancerId, isHidden };
    },

    deleteReview(reviewId: string): Promise<void> {
      return reviewService.remove(reviewId);
    },
  };
}

export type AdminService = ReturnType<typeof createAdminService>;
