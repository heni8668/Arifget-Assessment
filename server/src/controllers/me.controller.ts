import type { RequestHandler } from 'express';
import type { SavedService } from '../services/saved.service';

export function createMeController({ savedService }: { savedService: SavedService }) {
  const listSaved: RequestHandler = async (req, res) => {
    res.json({ data: await savedService.list(req.user!.id) });
  };

  const save: RequestHandler = async (req, res) => {
    await savedService.save(req.user!.id, res.locals.params.freelancerId);
    res.status(204).end();
  };

  const unsave: RequestHandler = async (req, res) => {
    await savedService.unsave(req.user!.id, res.locals.params.freelancerId);
    res.status(204).end();
  };

  return { listSaved, save, unsave };
}

export type MeController = ReturnType<typeof createMeController>;
