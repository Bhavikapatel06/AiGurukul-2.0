import { BaseRepository, FeedbackModel, IFeedbackDocument } from '@ai-gurukul/database';
import { FeedbackCategory, FeedbackStatus } from '@ai-gurukul/types';
import { Types } from 'mongoose';

export interface CreateFeedbackData {
  userId?: string | Types.ObjectId | null;
  userName: string;
  userEmail: string;
  category: FeedbackCategory;
  rating?: number | null;
  subject: string;
  message: string;
  pagePath?: string;
}

export class FeedbackRepository extends BaseRepository<IFeedbackDocument> {
  constructor() {
    super(FeedbackModel);
  }

  public async createFeedback(data: CreateFeedbackData): Promise<IFeedbackDocument> {
    const userObjectId =
      data.userId && Types.ObjectId.isValid(data.userId.toString())
        ? new Types.ObjectId(data.userId.toString())
        : null;

    const doc = new this.model({
      userId: userObjectId,
      userName: data.userName.trim(),
      userEmail: data.userEmail.toLowerCase().trim(),
      category: data.category || 'general',
      rating: data.rating ?? null,
      subject: data.subject.trim(),
      message: data.message.trim(),
      pagePath: data.pagePath || '/',
      status: 'open',
    });

    return doc.save();
  }

  public async updateStatus(
    feedbackId: string,
    status: FeedbackStatus,
    adminId: string,
    adminNotes?: string
  ): Promise<IFeedbackDocument | null> {
    const updateData: Record<string, unknown> = { status };
    if (adminNotes !== undefined) {
      updateData.adminNotes = adminNotes.trim();
    }
    if (status === 'resolved' || status === 'dismissed') {
      updateData.resolvedBy = new Types.ObjectId(adminId);
      updateData.resolvedAt = new Date();
    } else {
      updateData.resolvedBy = null;
      updateData.resolvedAt = null;
    }

    return this.model.findByIdAndUpdate(feedbackId, { $set: updateData }, { new: true }).exec();
  }
}
