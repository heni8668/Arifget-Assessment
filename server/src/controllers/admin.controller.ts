import type { RequestHandler } from 'express';
import type { AdminService } from '../services/admin.service';

export function createAdminController(adminService: AdminService) {
  const createCategory: RequestHandler = async (_req, res) => {
    res.status(201).json({ data: await adminService.createCategory(res.locals.body) });
  };

  const updateCategory: RequestHandler = async (_req, res) => {
    res.json({ data: await adminService.updateCategory(res.locals.params.id, res.locals.body) });
  };

  const deleteCategory: RequestHandler = async (_req, res) => {
    await adminService.deleteCategory(res.locals.params.id);
    res.status(204).end();
  };

  const listFreelancers: RequestHandler = async (_req, res) => {
    res.json(await adminService.listFreelancers(res.locals.query));
  };

  const moderateFreelancer: RequestHandler = async (_req, res) => {
    res.json({ data: await adminService.setHidden(res.locals.params.id, res.locals.body.isHidden) });
  };

  const deleteReview: RequestHandler = async (_req, res) => {
    await adminService.deleteReview(res.locals.params.id);
    res.status(204).end();
  };

  return { createCategory, updateCategory, deleteCategory, listFreelancers, moderateFreelancer, deleteReview };
}

export type AdminController = ReturnType<typeof createAdminController>;
