import type { RequestHandler } from 'express';
import type { ProfileService } from '../services/profile.service';

export function createProfileController(profileService: ProfileService) {
  const get: RequestHandler = async (req, res) => {
    res.json({ data: await profileService.get(req.user!.id) });
  };

  const update: RequestHandler = async (req, res) => {
    res.json({ data: await profileService.update(req.user!.id, res.locals.body) });
  };

  const setSkills: RequestHandler = async (req, res) => {
    res.json({ data: await profileService.setSkills(req.user!.id, res.locals.body.skills) });
  };

  const createService: RequestHandler = async (req, res) => {
    res.status(201).json({ data: await profileService.createService(req.user!.id, res.locals.body) });
  };

  const updateService: RequestHandler = async (req, res) => {
    res.json({ data: await profileService.updateService(req.user!.id, res.locals.params.id, res.locals.body) });
  };

  const deleteService: RequestHandler = async (req, res) => {
    await profileService.deleteService(req.user!.id, res.locals.params.id);
    res.status(204).end();
  };

  return { get, update, setSkills, createService, updateService, deleteService };
}

export type ProfileController = ReturnType<typeof createProfileController>;
