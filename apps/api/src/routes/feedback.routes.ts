import { Router } from 'express';
import { FeedbackController } from '../controllers/feedback.controller.js';
import { optionalAuth, requireAuth } from '../middlewares/auth.middleware.js';
import { validateBody } from '../middlewares/validate.middleware.js';
import { CreateFeedbackSchema } from '@ai-gurukul/validation';

export interface FeedbackRoutesOptions {
  feedbackController: FeedbackController;
  jwtSecret: string;
}

export function createFeedbackRouter(options: FeedbackRoutesOptions): Router {
  const router = Router();
  const { feedbackController, jwtSecret } = options;

  router.post(
    '/',
    optionalAuth(jwtSecret),
    validateBody(CreateFeedbackSchema),
    feedbackController.submit
  );
  router.get('/mine', requireAuth(jwtSecret), feedbackController.listMine);

  return router;
}
