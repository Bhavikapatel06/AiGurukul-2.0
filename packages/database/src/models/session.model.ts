import { Schema, model, Document, Model, Types } from 'mongoose';
import { DeviceCategory, SessionDTO } from '@ai-gurukul/types';

export interface ISessionDocument extends Document {
  userId: Types.ObjectId;
  refreshTokenHash: string;
  loginMethod: 'name_email' | 'password' | 'google';
  deviceType: DeviceCategory;
  userAgent: string;
  ipAddress: string;
  isValid: boolean;
  lastActivityAt?: Date;
  logoutAt?: Date | null;
  durationSeconds?: number;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
  toDTO(): SessionDTO;
}

export const SessionSchema = new Schema<ISessionDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    refreshTokenHash: {
      type: String,
      required: true,
      index: true,
    },
    loginMethod: {
      type: String,
      enum: ['name_email', 'password', 'google'],
      default: 'password',
    },
    deviceType: {
      type: String,
      enum: ['desktop', 'tablet', 'mobile', 'unknown'],
      default: 'unknown',
    },
    userAgent: {
      type: String,
      default: 'unknown',
    },
    ipAddress: {
      type: String,
      default: 'unknown',
    },
    isValid: {
      type: Boolean,
      default: true,
      index: true,
    },
    lastActivityAt: {
      type: Date,
      default: Date.now,
    },
    logoutAt: {
      type: Date,
      default: null,
    },
    durationSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    collection: 'user_sessions',
    timestamps: true,
    strict: 'throw',
  }
);

// TTL index to automatically purge expired sessions from MongoDB
SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
SessionSchema.index({ userId: 1, isValid: 1 });
SessionSchema.index({ createdAt: -1 });

SessionSchema.methods.toDTO = function (): SessionDTO {
  return {
    id: this._id ? this._id.toString() : '',
    userId: this.userId ? this.userId.toString() : '',
    isValid: this.isValid,
    loginMethod: this.loginMethod || 'password',
    deviceType: this.deviceType || 'unknown',
    userAgent: this.userAgent,
    ipAddress: this.ipAddress,
    lastActivityAt: this.lastActivityAt ? this.lastActivityAt.toISOString() : null,
    logoutAt: this.logoutAt ? this.logoutAt.toISOString() : null,
    durationSeconds: this.durationSeconds ?? 0,
    expiresAt: this.expiresAt ? this.expiresAt.toISOString() : new Date().toISOString(),
    createdAt: this.createdAt ? this.createdAt.toISOString() : new Date().toISOString(),
    updatedAt: this.updatedAt ? this.updatedAt.toISOString() : new Date().toISOString(),
  };
};

export const SessionModel: Model<ISessionDocument> = model<ISessionDocument>(
  'Session',
  SessionSchema
);
