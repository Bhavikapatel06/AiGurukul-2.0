import mongoose, { Document, Schema, Types } from 'mongoose';
import { FeedbackCategory, FeedbackDTO, FeedbackStatus } from '@ai-gurukul/types';

export interface IFeedback {
  userId?: Types.ObjectId | null;
  userName: string;
  userEmail: string;
  category: FeedbackCategory;
  rating?: number | null;
  subject: string;
  message: string;
  pagePath?: string;
  status: FeedbackStatus;
  adminNotes?: string | null;
  resolvedBy?: Types.ObjectId | null;
  resolvedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IFeedbackDocument extends IFeedback, Document {
  _id: Types.ObjectId;
  toDTO(): FeedbackDTO;
}

const FeedbackSchema = new Schema<IFeedbackDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    userName: { type: String, required: true, trim: true },
    userEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    category: {
      type: String,
      enum: ['bug', 'feature', 'content', 'accuracy', 'ux', 'general'],
      default: 'general',
      index: true,
    },
    rating: { type: Number, min: 1, max: 5, default: null },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    pagePath: { type: String, trim: true, default: '/' },
    status: {
      type: String,
      enum: ['open', 'in_review', 'resolved', 'dismissed'],
      default: 'open',
      index: true,
    },
    adminNotes: { type: String, trim: true, default: null },
    resolvedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    resolvedAt: { type: Date, default: null },
  },
  {
    collection: 'feedback',
    timestamps: true,
    strict: 'throw',
  }
);

FeedbackSchema.index({ status: 1, createdAt: -1 });
FeedbackSchema.index({ category: 1, createdAt: -1 });
FeedbackSchema.index({ userId: 1, createdAt: -1 });
FeedbackSchema.index({ createdAt: -1 });

FeedbackSchema.methods.toDTO = function (): FeedbackDTO {
  return {
    id: this._id.toString(),
    userId: this.userId ? this.userId.toString() : null,
    userName: this.userName,
    userEmail: this.userEmail,
    category: this.category,
    rating: this.rating ?? null,
    subject: this.subject,
    message: this.message,
    pagePath: this.pagePath || '/',
    status: this.status,
    adminNotes: this.adminNotes || null,
    resolvedBy: this.resolvedBy ? this.resolvedBy.toString() : null,
    resolvedAt: this.resolvedAt ? this.resolvedAt.toISOString() : null,
    createdAt: this.createdAt.toISOString(),
    updatedAt: this.updatedAt.toISOString(),
  };
};

export const FeedbackModel = mongoose.model<IFeedbackDocument>('Feedback', FeedbackSchema);
