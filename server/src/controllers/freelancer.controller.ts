import type { RequestHandler } from 'express';
import type { FreelancerService } from '../services/freelancer.service';
import type { ListQuery } from '../validators/freelancer.validators';

export function createFreelancerController(freelancerService: FreelancerService) {
  const list: RequestHandler = async (_req, res) => {
    res.json(await freelancerService.list(res.locals.query as ListQuery));
  };

  const getBySlug: RequestHandler = async (req, res) => {
    const { slug } = res.locals.params as { slug: string };
    res.json({ data: await freelancerService.getProfile(slug, req.user) });
  };

  return { list, getBySlug };
}

export type FreelancerController = ReturnType<typeof createFreelancerController>;
