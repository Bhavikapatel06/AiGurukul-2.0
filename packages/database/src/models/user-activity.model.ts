import mongoose, { Document, Schema, Types } from 'mongoose';
import {
  ActivityEventType,
  ActivityFeature,
  DeviceCategory,
  UserActivityDTO,
} from '@ai-gurukul/types';

export interface IUserActivity {
  userId?: Types.ObjectId | null;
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
  timestamp: Date;
}

export interface IUserActivityDocument extends IUserActivity, Document {
  _id: Types.ObjectId;
  toDTO(): UserActivityDTO;
}

const UserActivitySchema = new Schema<IUserActivityDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    userEmail: { type: String, lowercase: true, trim: true, default: null, index: true },
    userName: { type: String, trim: true, default: null },
    eventType: {
      type: String,
      enum: [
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
      ],
      required: true,
      index: true,
    },
    feature: {
      type: String,
      enum: [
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
      ],
      required: true,
      index: true,
    },
    path: { type: String, required: true, trim: true },
    entityId: { type: String, trim: true, default: null },
    entityTitle: { type: String, trim: true, default: null },
    metadata: { type: Schema.Types.Mixed, default: {} },
    durationSeconds: { type: Number, min: 0, default: 0 },
    deviceType: {
      type: String,
      enum: ['desktop', 'tablet', 'mobile', 'unknown'],
      default: 'unknown',
    },
    timestamp: { type: Date, default: Date.now, index: true },
  },
  {
    collection: 'user_activities',
    strict: 'throw',
  }
);

UserActivitySchema.index({ userId: 1, timestamp: -1 });
UserActivitySchema.index({ eventType: 1, timestamp: -1 });
UserActivitySchema.index({ feature: 1, timestamp: -1 });
UserActivitySchema.index({ userEmail: 1, timestamp: -1 });
UserActivitySchema.index({ timestamp: -1 });

UserActivitySchema.methods.toDTO = function (): UserActivityDTO {
  return {
    id: this._id.toString(),
    userId: this.userId ? this.userId.toString() : null,
    userEmail: this.userEmail || null,
    userName: this.userName || null,
    eventType: this.eventType,
    feature: this.feature,
    path: this.path,
    entityId: this.entityId || null,
    entityTitle: this.entityTitle || null,
    metadata: this.metadata || {},
    durationSeconds: this.durationSeconds ?? 0,
    deviceType: this.deviceType || 'unknown',
    timestamp: (this.timestamp || new Date()).toISOString(),
  };
};

export const UserActivityModel = mongoose.model<IUserActivityDocument>(
  'UserActivity',
  UserActivitySchema
);
