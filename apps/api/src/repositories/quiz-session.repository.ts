import { BaseRepository, IQuizSessionDocument, QuizSessionModel } from '@ai-gurukul/database';
import { SaveQuizSessionInput } from '@ai-gurukul/types';
import { Types } from 'mongoose';

export class QuizSessionRepository extends BaseRepository<IQuizSessionDocument> {
  constructor() {
    super(QuizSessionModel);
  }

  public async upsertSession(
    userId: string,
    input: SaveQuizSessionInput
  ): Promise<IQuizSessionDocument> {
    const userObjId = new Types.ObjectId(userId);
    return this.model
      .findOneAndUpdate(
        { userId: userObjId, quizId: input.quizId },
        {
          $set: {
            userId: userObjId,
            quizId: input.quizId,
            quizTopic: input.quizTopic,
            currentQuestionIdx: input.currentQuestionIdx,
            selectedAnswers: input.selectedAnswers || {},
            startTime: new Date(input.startTimeMs),
            expiresAt: new Date(input.deadlineMs),
            remainingTimeSeconds: Math.max(0, Math.floor(input.remainingSeconds)),
            submissionStatus: 'in_progress',
          },
        },
        { upsert: true, new: true }
      )
      .exec() as Promise<IQuizSessionDocument>;
  }

  public async findActiveSessionByUser(userId: string): Promise<IQuizSessionDocument | null> {
    const now = new Date();
    return this.model
      .findOne({
        userId: new Types.ObjectId(userId),
        submissionStatus: 'in_progress',
        expiresAt: { $gt: now },
      })
      .sort({ updatedAt: -1 })
      .exec();
  }

  public async markSubmitted(userId: string, quizId: string): Promise<void> {
    await this.model
      .updateMany(
        {
          userId: new Types.ObjectId(userId),
          $or: [{ quizId }, { quizTopic: quizId }],
          submissionStatus: 'in_progress',
        },
        { $set: { submissionStatus: 'submitted', remainingTimeSeconds: 0 } }
      )
      .exec();
  }

  public async deleteUserQuizSession(userId: string, quizId: string): Promise<void> {
    await this.model
      .deleteOne({
        userId: new Types.ObjectId(userId),
        quizId,
      })
      .exec();
  }
}
