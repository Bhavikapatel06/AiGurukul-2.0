import { Router } from 'express';
import { ApiConfig } from '@ai-gurukul/config';
import {
  AdminAddEmailSchema,
  AdminUpdateFeedbackSchema,
  AdminUpdateUserRoleSchema,
  AdminUpdateUserStatusSchema,
} from '@ai-gurukul/validation';
import { AdminController } from '../controllers/admin.controller.js';
import { requireAdmin, requireAuth, requireRole } from '../middlewares/auth.middleware.js';
import { validateBody } from '../middlewares/validate.middleware.js';
import { UserRepository } from '../repositories/user.repository.js';
import { AdminUserRepository } from '../repositories/admin-user.repository.js';

export interface AdminRoutesOptions {
  adminController: AdminController;
  jwtSecret: string;
  config?: ApiConfig;
  userRepo?: UserRepository;
  adminUserRepo?: AdminUserRepository;
}

export function createAdminRouter(options: AdminRoutesOptions): Router {
  const router = Router();
  const { adminController, jwtSecret, config, userRepo, adminUserRepo } = options;

  // Enforce strict backend admin verification against MongoDB + admin_users allowlist
  if (config && userRepo) {
    router.use(requireAdmin(jwtSecret, config, userRepo, adminUserRepo));
  } else {
    router.use(requireAuth(jwtSecret));
    router.use(requireRole(['admin']));
  }

  router.get('/overview', adminController.getOverview);
  router.get('/users', adminController.listUsers);
  router.patch(
    '/users/:userId/role',
    validateBody(AdminUpdateUserRoleSchema),
    adminController.updateUserRole
  );
  router.patch(
    '/users/:userId/status',
    validateBody(AdminUpdateUserStatusSchema),
    adminController.updateUserStatus
  );

  router.get('/activities', adminController.listActivities);
  router.get('/analytics/scriptures', adminController.getScriptureAnalytics);
  router.get('/analytics/mentors', adminController.getMentorAnalytics);
  router.get('/analytics/translations', adminController.getTranslationAnalytics);
  router.get('/analytics/ayurveda', adminController.getAyurvedaAndGraphAnalytics);
  router.get('/analytics/quizzes', adminController.getQuizAnalytics);
  router.get('/analytics/gamification', adminController.getGamificationAnalytics);

  router.get('/feedback', adminController.listFeedback);
  router.patch(
    '/feedback/:feedbackId',
    validateBody(AdminUpdateFeedbackSchema),
    adminController.updateFeedback
  );

  router.get('/admins', adminController.listAdmins);
  router.post('/admins', validateBody(AdminAddEmailSchema), adminController.addAdmin);
  router.delete('/admins/:adminId', adminController.removeAdmin);

  router.get('/logs', adminController.listAdminLogs);
  router.get('/settings', adminController.getSettings);

  return router;
}
