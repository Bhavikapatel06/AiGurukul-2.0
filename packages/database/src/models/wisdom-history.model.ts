import mongoose, { Document, Schema, Types } from 'mongoose';
import { WisdomHistoryDTO } from '@ai-gurukul/types';

export interface IWisdomHistory {
  userId?: Types.ObjectId | null;
  userEmail?: string | null;
  userName?: string | null;
  conversationId?: Types.ObjectId | null;
  persona: string;
  question: string;
  answer: string;
  citationsCount: number;
  createdAt: Date;
}

export interface IWisdomHistoryDocument extends IWisdomHistory, Document {
  _id: Types.ObjectId;
  toDTO(): WisdomHistoryDTO;
}

const WisdomHistorySchema = new Schema<IWisdomHistoryDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    userEmail: { type: String, lowercase: true, trim: true, default: null, index: true },
    userName: { type: String, trim: true, default: null },
    conversationId: { type: Schema.Types.ObjectId, ref: 'Conversation', default: null, index: true },
    persona: { type: String, required: true, trim: true, index: true },
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
    citationsCount: { type: Number, default: 0, min: 0 },
    createdAt: { type: Date, default: Date.now, index: true },
  },
  {
    collection: 'wisdom_history',
    strict: 'throw',
  }
);

WisdomHistorySchema.index({ userId: 1, createdAt: -1 });
WisdomHistorySchema.index({ persona: 1, createdAt: -1 });
WisdomHistorySchema.index({ createdAt: -1 });

WisdomHistorySchema.methods.toDTO = function (): WisdomHistoryDTO {
  return {
    id: this._id.toString(),
    userId: this.userId ? this.userId.toString() : null,
    userEmail: this.userEmail || null,
    userName: this.userName || null,
    conversationId: this.conversationId ? this.conversationId.toString() : null,
    persona: this.persona,
    question: this.question,
    answer: this.answer,
    citationsCount: this.citationsCount ?? 0,
    createdAt: (this.createdAt || new Date()).toISOString(),
  };
};

export const WisdomHistoryModel = mongoose.model<IWisdomHistoryDocument>(
  'WisdomHistory',
  WisdomHistorySchema
);
