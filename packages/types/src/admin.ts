export type UserAccountStatus = 'active' | 'disabled';

export type ActivityFeature =
  | 'library'
  | 'translation'
  | 'mentor'
  | 'ayurveda'
  | 'graph'
  | 'quiz'
  | 'gamification'
  | 'auth'
  | 'feedback'
  | 'general';

export type ActivityEventType =
  | 'page_view'
  | 'scripture_read'
  | 'translation_used'
  | 'mentor_chat'
  | 'ayurveda_view'
  | 'graph_interaction'
  | 'quiz_started'
  | 'quiz_completed'
  | 'gamification_event'
  | 'login'
  | 'logout'
  | 'feedback_submitted';

export type DeviceCategory = 'desktop' | 'tablet' | 'mobile' | 'unknown';

export interface UserActivityDTO {
  id: string;
  userId?: string | null;
  userEmail?: string | null;
  userName?: string | null;
  eventType: ActivityEventType;
  feature: ActivityFeature;
  path: string;
  entityId?: string | null;
  entityTitle?: string | null;
  metadata?: Record<string, unknown>;
  durationSeconds?: number;
  deviceType: DeviceCategory;
  timestamp: string;
}

export type FeedbackCategory = 'bug' | 'feature' | 'content' | 'accuracy' | 'ux' | 'general';
export type FeedbackStatus = 'open' | 'in_review' | 'resolved' | 'dismissed';

export interface FeedbackDTO {
  id: string;
  userId?: string | null;
  userName: string;
  userEmail: string;
  category: FeedbackCategory;
  rating?: number | null;
  subject: string;
  message: string;
  pagePath?: string;
  status: FeedbackStatus;
  adminNotes?: string | null;
  resolvedBy?: string | null;
  resolvedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type AdminActionType =
  | 'admin_login'
  | 'admin_added'
  | 'admin_removed'
  | 'role_updated'
  | 'user_status_updated'
  | 'feedback_updated'
  | 'settings_updated'
  | 'audit_viewed';

export interface AdminUserDTO {
  id: string;
  email: string;
  fullName?: string | null;
  addedBy?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WisdomHistoryDTO {
  id: string;
  userId?: string | null;
  userEmail?: string | null;
  userName?: string | null;
  conversationId?: string | null;
  persona: string;
  question: string;
  answer: string;
  citationsCount: number;
  createdAt: string;
}

export interface AdminLogDTO {
  id: string;
  adminId: string;
  adminEmail: string;
  adminName: string;
  action: AdminActionType;
  targetType: 'user' | 'feedback' | 'system' | 'session';
  targetId?: string | null;
  targetEmail?: string | null;
  details?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  timestamp: string;
}

export interface SimpleLoginRequestDTO {
  fullName: string;
  email: string;
}
