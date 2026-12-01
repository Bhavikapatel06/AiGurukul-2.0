import { BaseRepository, IWisdomHistoryDocument, WisdomHistoryModel } from '@ai-gurukul/database';
import { Types } from 'mongoose';

export interface CreateWisdomHistoryData {
  userId?: string | Types.ObjectId | null;
  userEmail?: string | null;
  userName?: string | null;
  conversationId?: string | Types.ObjectId | null;
  persona: string;
  question: string;
  answer: string;
  citationsCount?: number;
}

export class WisdomHistoryRepository extends BaseRepository<IWisdomHistoryDocument> {
  constructor() {
    super(WisdomHistoryModel);
  }

  public async recordExchange(data: CreateWisdomHistoryData): Promise<IWisdomHistoryDocument> {
    const userObjectId =
      data.userId && Types.ObjectId.isValid(data.userId.toString())
        ? new Types.ObjectId(data.userId.toString())
        : null;
    const convObjectId =
      data.conversationId && Types.ObjectId.isValid(data.conversationId.toString())
        ? new Types.ObjectId(data.conversationId.toString())
        : null;

    const doc = new this.model({
      userId: userObjectId,
      userEmail: data.userEmail ? data.userEmail.toLowerCase().trim() : null,
      userName: data.userName ? data.userName.trim() : null,
      conversationId: convObjectId,
      persona: data.persona,
      question: data.question.trim(),
      answer: data.answer.trim(),
      citationsCount: data.citationsCount ?? 0,
      createdAt: new Date(),
    });

    return doc.save();
  }
}
