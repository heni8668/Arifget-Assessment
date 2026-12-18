import type { Viewer } from './auth';

declare global {
  namespace Express {
    interface Request {
      /** Set by the authenticate / optionalAuthenticate middleware. */
      user?: Viewer;
    }
  }
}

export {};
