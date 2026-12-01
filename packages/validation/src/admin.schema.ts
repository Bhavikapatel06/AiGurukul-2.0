import { z } from 'zod';

export const TrackActivitySchema = z.object({
  eventType: z.enum([
    'page_view',
    'scripture_read',
    'translation_used',
    'mentor_chat',
    'ayurveda_view',
    'graph_interaction',
    'quiz_started',
    'quiz_completed',
    'gamification_event',
    'login',
    'logout',
    'feedback_submitted',
  ]),
  feature: z.enum([
    'library',
    'translation',
    'mentor',
    'ayurveda',
    'graph',
    'quiz',
    'gamification',
    'auth',
    'feedback',
    'general',
  ]),
  path: z.string().min(1).max(300).trim(),
  entityId: z.string().max(150).trim().optional(),
  entityTitle: z.string().max(250).trim().optional(),
  metadata: z.record(z.unknown()).optional(),
  durationSeconds: z.number().min(0).max(86400).optional(),
  deviceType: z.enum(['desktop', 'tablet', 'mobile', 'unknown']).optional(),
});

export const CreateFeedbackSchema = z.object({
  userName: z.string().min(2, 'Name must be at least 2 characters').max(80).trim().optional(),
  userEmail: z.string().email('Valid email is required').toLowerCase().trim().optional(),
  category: z.enum(['bug', 'feature', 'content', 'accuracy', 'ux', 'general']).default('general'),
  rating: z.number().int().min(1).max(5).optional(),
  subject: z.string().min(3, 'Subject is too short').max(150).trim(),
  message: z.string().min(5, 'Message must be at least 5 characters').max(3000).trim(),
  pagePath: z.string().max(300).trim().optional(),
});

export const AdminUpdateUserStatusSchema = z.object({
  status: z.enum(['active', 'disabled']),
});

export const AdminUpdateUserRoleSchema = z.object({
  role: z.enum(['learner', 'scholar', 'admin']),
});

export const AdminUpdateFeedbackSchema = z.object({
  status: z.enum(['open', 'in_review', 'resolved', 'dismissed']),
  adminNotes: z.string().max(1500).trim().optional(),
});

export const AdminAddEmailSchema = z.object({
  email: z.string().email('Please enter a valid email address').toLowerCase().trim(),
  fullName: z.string().min(2).max(80).trim().optional(),
});
