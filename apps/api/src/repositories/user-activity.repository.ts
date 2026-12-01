import {
  BaseRepository,
  IUserActivityDocument,
  UserActivityModel,
} from '@ai-gurukul/database';
import { ActivityEventType, ActivityFeature, DeviceCategory } from '@ai-gurukul/types';
import { Types } from 'mongoose';

export interface CreateActivityData {
  userId?: string | Types.ObjectId | null;
  userEmail?: string | null;
  userName?: string | null;
  eventType: ActivityEventType;
  feature: ActivityFeature;
  path: string;
  entityId?: string | null;
  entityTitle?: string | null;
  metadata?: Record<string, unknown>;
  durationSeconds?: number;
  deviceType?: DeviceCategory;
  timestamp?: Date;
}

export class UserActivityRepository extends BaseRepository<IUserActivityDocument> {
  constructor() {
    super(UserActivityModel);
  }

  public async recordActivity(data: CreateActivityData): Promise<IUserActivityDocument> {
    const userObjectId =
      data.userId && Types.ObjectId.isValid(data.userId.toString())
        ? new Types.ObjectId(data.userId.toString())
        : null;

    const doc = new this.model({
      userId: userObjectId,
      userEmail: data.userEmail ? data.userEmail.toLowerCase().trim() : null,
      userName: data.userName ? data.userName.trim() : null,
      eventType: data.eventType,
      feature: data.feature,
      path: data.path,
      entityId: data.entityId || null,
      entityTitle: data.entityTitle || null,
      metadata: data.metadata || {},
      durationSeconds: data.durationSeconds ?? 0,
      deviceType: data.deviceType || 'unknown',
      timestamp: data.timestamp || new Date(),
    });

    return doc.save();
  }
}
