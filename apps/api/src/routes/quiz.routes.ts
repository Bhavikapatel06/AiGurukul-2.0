import { Router } from 'express';
import { QuizController } from '../controllers/quiz.controller.js';
import { requireAuth, optionalAuth } from '../middlewares/auth.middleware.js';
import { validateBody, validateQuery } from '../middlewares/validate.middleware.js';
import {
  createQuizSchema,
  submitQuizAttemptSchema,
  generateDynamicQuizSchema,
  saveQuizSessionSchema,
  quizFilterSchema,
} from '@ai-gurukul/validation';

export interface QuizRoutesOptions {
  quizController: QuizController;
  jwtSecret: string;
}

export function createQuizRouter(options: QuizRoutesOptions): Router {
  const router = Router();
  const { quizController, jwtSecret } = options;
  const authGuard = requireAuth(jwtSecret);
  const optionalAuthGuard = optionalAuth(jwtSecret);

  // 1. List quizzes with filters & pagination (shared prepared quizzes + viewer's own private quizzes)
  router.get('/', optionalAuthGuard, validateQuery(quizFilterSchema), quizController.getQuizzes);

  // 2. Generate dynamic on-the-fly AI quiz (Protected — saved strictly to creator)
  router.post(
    '/generate',
    authGuard,
    validateBody(generateDynamicQuizSchema),
    quizController.generateDynamicQuiz
  );

  // 3. Authenticated user's active ongoing quiz sessions
  router.get('/sessions/active', authGuard, quizController.getActiveSession);
  router.put(
    '/sessions',
    authGuard,
    validateBody(saveQuizSessionSchema),
    quizController.saveSession
  );
  router.delete('/sessions/:quizId', authGuard, quizController.deleteSession);

  // 4. User's quiz stats & history (Protected)
  router.get('/attempts/me', authGuard, quizController.getUserAttempts);
  router.get('/stats/me', authGuard, quizController.getUserStats);

  // 5. Specific attempt review (Protected + strict owner check)
  router.get('/attempts/:id', authGuard, quizController.getAttempt);

  // 6. Submit quiz attempt for scoring (Protected — attributed strictly to req.user.sub)
  router.post(
    '/attempt',
    authGuard,
    validateBody(submitQuizAttemptSchema),
    quizController.submitAttempt
  );

  // 7. Create curated quiz (Protected)
  router.post('/', authGuard, validateBody(createQuizSchema), quizController.createQuiz);

  // 8. Get single quiz client payload (enforces private quiz ownership)
  router.get('/:id', optionalAuthGuard, quizController.getQuiz);

  return router;
}
