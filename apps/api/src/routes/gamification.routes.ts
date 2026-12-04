import { Router } from 'express';
import { GamificationController } from '../controllers/gamification.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

export interface GamificationRoutesOptions {
  controller: GamificationController;
  jwtSecret: string;
}

export function createGamificationRouter(options: GamificationRoutesOptions): Router {
  const router = Router();
  const { controller, jwtSecret } = options;
  const authGuard = requireAuth(jwtSecret);

  // Profile, stats, XP, level (Strictly isolated per authenticated user)
  router.get('/profile', authGuard, controller.getProfile);
  router.post('/award-xp', authGuard, controller.awardXp);

  // Quests
  router.get('/quests', authGuard, controller.getQuests);
  router.post('/quests/:id/claim', authGuard, controller.claimQuest);

  // Bazaar
  router.get('/bazaar', controller.getBazaarCatalog);
  router.post('/bazaar/buy', authGuard, controller.buyBazaarItem);

  // Inventory
  router.get('/inventory', authGuard, controller.getInventory);
  router.post('/inventory/equip', authGuard, controller.equipItem);

  // Jigsaw Mini-Game (3x4)
  router.get('/jigsaw/puzzles', controller.getPuzzles);
  router.get('/jigsaw/puzzles/:id', controller.getPuzzleById);
  router.post('/jigsaw/complete', authGuard, controller.submitJigsaw);

  // Saga 20-Level Mastery (Strict per-user ownership & atomic duplicate reward protection)
  router.post('/saga/complete', authGuard, controller.completeSagaLevel);
  router.post('/saga/guess', authGuard, controller.recordSagaGuess);

  return router;
}
