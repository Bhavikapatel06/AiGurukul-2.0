import { AdminLogModel, BaseRepository, IAdminLogDocument } from '@ai-gurukul/database';
import { AdminActionType } from '@ai-gurukul/types';
import { Types } from 'mongoose';

export interface RecordAdminLogData {
  adminId: string | Types.ObjectId;
  adminEmail: string;
  adminName: string;
  action: AdminActionType;
  targetType: 'user' | 'feedback' | 'system' | 'session';
  targetId?: string | null;
  targetEmail?: string | null;
  details?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}

export class AdminLogRepository extends BaseRepository<IAdminLogDocument> {
  constructor() {
    super(AdminLogModel);
  }

  public async recordLog(data: RecordAdminLogData): Promise<IAdminLogDocument> {
    const doc = new this.model({
      adminId: typeof data.adminId === 'string' ? new Types.ObjectId(data.adminId) : data.adminId,
      adminEmail: data.adminEmail.toLowerCase().trim(),
      adminName: data.adminName.trim(),
      action: data.action,
      targetType: data.targetType,
      targetId: data.targetId || null,
      targetEmail: data.targetEmail ? data.targetEmail.toLowerCase().trim() : null,
      details: data.details || {},
      ipAddress: data.ipAddress || 'unknown',
      userAgent: data.userAgent || 'unknown',
      timestamp: new Date(),
    });

    return doc.save();
  }
}
