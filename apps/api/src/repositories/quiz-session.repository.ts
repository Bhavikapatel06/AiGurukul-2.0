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
    const filter = { userId: userObjId, quizId: input.quizId };
    const incomingStartTime = new Date(input.startTimeMs);

    const updateDoc = {
      $set: {
        userId: userObjId,
        quizId: input.quizId,
        quizTopic: input.quizTopic,
        currentQuestionIdx: input.currentQuestionIdx,
        selectedAnswers: input.selectedAnswers || {},
        startTime: incomingStartTime,
        expiresAt: new Date(input.deadlineMs),
        remainingTimeSeconds: Math.max(0, Math.floor(input.remainingSeconds)),
        submissionStatus: 'in_progress' as const,
      },
    };

    // Atomic conditional update: never resurrect a submitted attempt from the same or newer startTime
    const updated = await this.model
      .findOneAndUpdate(
        {
          ...filter,
          $or: [
            { submissionStatus: { $ne: 'submitted' } },
            { startTime: { $lt: incomingStartTime } },
          ],
        },
        updateDoc,
        { new: true }
      )
      .exec();

    if (updated) {
      return updated;
    }

    const existing = await this.model.findOne(filter).exec();
    if (existing) {
      // Existing session is 'submitted' with startTime >= incomingStartTime; ignore stale PUT
      return existing;
    }

    // No session document existed yet -> insert atomically (handle E11000 concurrent insert race)
    try {
      return (await this.model
        .findOneAndUpdate(filter, updateDoc, { upsert: true, new: true })
        .exec()) as IQuizSessionDocument;
    } catch (err: any) {
      if (err?.code === 11000) {
        const retried = await this.model
          .findOneAndUpdate(
            {
              ...filter,
              $or: [
                { submissionStatus: { $ne: 'submitted' } },
                { startTime: { $lt: incomingStartTime } },
              ],
            },
            updateDoc,
            { new: true }
          )
          .exec();
        if (retried) return retried;
        const racedExisting = await this.model.findOne(filter).exec();
        if (racedExisting) return racedExisting;
      }
      throw err;
    }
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
