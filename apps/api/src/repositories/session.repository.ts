import { BaseRepository, ISessionDocument, SessionModel } from '@ai-gurukul/database';
import { DeviceCategory } from '@ai-gurukul/types';
import { Types } from 'mongoose';
import { detectDeviceType } from '../utils/device.util.js';

export interface CreateSessionData {
  userId: string | Types.ObjectId;
  refreshTokenHash: string;
  loginMethod?: 'name_email' | 'password' | 'google';
  deviceType?: DeviceCategory;
  userAgent?: string;
  ipAddress?: string;
  expiresAt: Date;
}

export class SessionRepository extends BaseRepository<ISessionDocument> {
  constructor() {
    super(SessionModel);
  }

  public async createSession(data: CreateSessionData): Promise<ISessionDocument> {
    const userAgent = data.userAgent || 'unknown';
    const session = new this.model({
      userId: typeof data.userId === 'string' ? new Types.ObjectId(data.userId) : data.userId,
      refreshTokenHash: data.refreshTokenHash,
      loginMethod: data.loginMethod || 'password',
      deviceType: data.deviceType || detectDeviceType(userAgent),
      userAgent,
      ipAddress: data.ipAddress || 'unknown',
      expiresAt: data.expiresAt,
      lastActivityAt: new Date(),
      isValid: true,
    });

    return session.save();
  }

  public async findValidSessionByTokenHash(
    refreshTokenHash: string
  ): Promise<ISessionDocument | null> {
    return this.model
      .findOne({
        refreshTokenHash,
        isValid: true,
        expiresAt: { $gt: new Date() },
      })
      .exec();
  }

  public async rotateSessionToken(
    sessionId: string,
    newRefreshTokenHash: string,
    newExpiresAt: Date
  ): Promise<ISessionDocument | null> {
    return this.model
      .findByIdAndUpdate(
        sessionId,
        {
          $set: {
            refreshTokenHash: newRefreshTokenHash,
            expiresAt: newExpiresAt,
            isValid: true,
          },
        },
        { new: true }
      )
      .exec();
  }

  public async invalidateSession(sessionId: string): Promise<void> {
    await this.model
      .findByIdAndUpdate(sessionId, { $set: { isValid: false, logoutAt: new Date() } })
      .exec();
  }

  public async invalidateByTokenHash(refreshTokenHash: string): Promise<ISessionDocument | null> {
    const existing = await this.model.findOne({ refreshTokenHash }).exec();
    if (!existing) return null;
    const now = new Date();
    const durationSeconds = existing.createdAt
      ? Math.max(0, Math.round((now.getTime() - existing.createdAt.getTime()) / 1000))
      : 0;
    return this.model
      .findByIdAndUpdate(
        existing._id,
        {
          $set: {
            isValid: false,
            logoutAt: now,
            durationSeconds,
          },
        },
        { new: true }
      )
      .exec();
  }

  public async invalidateAllUserSessions(userId: string | Types.ObjectId): Promise<void> {
    const userObjectId = typeof userId === 'string' ? new Types.ObjectId(userId) : userId;
    await this.model.updateMany({ userId: userObjectId }, { $set: { isValid: false } }).exec();
  }
}
