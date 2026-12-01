import mongoose, { Document, Schema, Types } from 'mongoose';
import { AdminActionType, AdminLogDTO } from '@ai-gurukul/types';

export interface IAdminLog {
  adminId: Types.ObjectId;
  adminEmail: string;
  adminName: string;
  action: AdminActionType;
  targetType: 'user' | 'feedback' | 'system' | 'session';
  targetId?: string | null;
  targetEmail?: string | null;
  details?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date;
}

export interface IAdminLogDocument extends IAdminLog, Document {
  _id: Types.ObjectId;
  toDTO(): AdminLogDTO;
}

const AdminLogSchema = new Schema<IAdminLogDocument>(
  {
    adminId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    adminEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    adminName: { type: String, required: true, trim: true },
    action: {
      type: String,
      enum: [
        'admin_login',
        'admin_added',
        'admin_removed',
        'role_updated',
        'user_status_updated',
        'feedback_updated',
        'settings_updated',
        'audit_viewed',
      ],
      required: true,
      index: true,
    },
    targetType: {
      type: String,
      enum: ['user', 'feedback', 'system', 'session'],
      required: true,
      index: true,
    },
    targetId: { type: String, default: null },
    targetEmail: { type: String, lowercase: true, trim: true, default: null },
    details: { type: Schema.Types.Mixed, default: {} },
    ipAddress: { type: String, default: 'unknown' },
    userAgent: { type: String, default: 'unknown' },
    timestamp: { type: Date, default: Date.now, index: true },
  },
  {
    collection: 'admin_logs',
    strict: 'throw',
  }
);

AdminLogSchema.index({ adminId: 1, timestamp: -1 });
AdminLogSchema.index({ adminEmail: 1, timestamp: -1 });
AdminLogSchema.index({ action: 1, timestamp: -1 });
AdminLogSchema.index({ timestamp: -1 });

AdminLogSchema.methods.toDTO = function (): AdminLogDTO {
  return {
    id: this._id.toString(),
    adminId: this.adminId.toString(),
    adminEmail: this.adminEmail,
    adminName: this.adminName,
    action: this.action,
    targetType: this.targetType,
    targetId: this.targetId || null,
    targetEmail: this.targetEmail || null,
    details: this.details || {},
    ipAddress: this.ipAddress || 'unknown',
    userAgent: this.userAgent || 'unknown',
    timestamp: (this.timestamp || new Date()).toISOString(),
  };
};

export const AdminLogModel = mongoose.model<IAdminLogDocument>('AdminLog', AdminLogSchema);
