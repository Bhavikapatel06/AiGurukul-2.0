import { Router } from 'express';
import { ActivityController } from '../controllers/activity.controller.js';
import { optionalAuth, requireAuth } from '../middlewares/auth.middleware.js';
import { validateBody } from '../middlewares/validate.middleware.js';
import { TrackActivitySchema } from '@ai-gurukul/validation';

export interface ActivityRoutesOptions {
  activityController: ActivityController;
  jwtSecret: string;
}

export function createActivityRouter(options: ActivityRoutesOptions): Router {
  const router = Router();
  const { activityController, jwtSecret } = options;

  router.get('/', requireAuth(jwtSecret), activityController.listMine);
  router.post(
    '/',
    optionalAuth(jwtSecret),
    validateBody(TrackActivitySchema),
    activityController.track
  );
  router.get('/mine', requireAuth(jwtSecret), activityController.listMine);

  return router;
}
