import { BaseRepository, IQuizAttemptDocument, QuizAttemptModel } from '@ai-gurukul/database';
import { Types } from 'mongoose';

export class QuizAttemptRepository extends BaseRepository<IQuizAttemptDocument> {
  constructor() {
    super(QuizAttemptModel);
  }

  public async recordAttempt(
    data: Omit<Partial<IQuizAttemptDocument>, '_id'>
  ): Promise<IQuizAttemptDocument> {
    const attempt = new this.model(data);
    return attempt.save();
  }

  public async findByUser(userId: string, limit = 20): Promise<IQuizAttemptDocument[]> {
    return this.model
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ completedAt: -1 })
      .limit(limit)
      .exec();
  }

  public async findByUserAndClientSubmissionId(
    userId: string,
    quizId: string,
    clientSubmissionId: string
  ): Promise<IQuizAttemptDocument | null> {
    if (!clientSubmissionId || !Types.ObjectId.isValid(userId) || !Types.ObjectId.isValid(quizId)) {
      return null;
    }
    return this.model
      .findOne({
        userId: new Types.ObjectId(userId),
        quizId: new Types.ObjectId(quizId),
        clientSubmissionId,
      })
      .exec();
  }

  public async findByQuiz(quizId: string, limit = 20): Promise<IQuizAttemptDocument[]> {
    return this.model
      .find({ quizId: new Types.ObjectId(quizId) })
      .sort({ completedAt: -1 })
      .limit(limit)
      .exec();
  }

  public async getUserStats(userId: string): Promise<{
    totalAttempts: number;
    passedAttempts: number;
    averageScore: number;
    highestScore: number;
    chocolateRewards: number;
    rewardedQuizIds: string[];
    completedQuizIds: string[];
    passedQuizIds: string[];
    completedQuizTitles: string[];
    topicProgress: Record<string, { attempts: number; passed: number; bestPercentage: number }>;
  }> {
    const attempts = await this.model
      .find({ userId: new Types.ObjectId(userId) })
      .select('quizId quizTitle domain score totalQuestions percentage passed rewardUnlocked')
      .exec();

    if (attempts.length === 0) {
      return {
        totalAttempts: 0,
        passedAttempts: 0,
        averageScore: 0,
        highestScore: 0,
        chocolateRewards: 0,
        rewardedQuizIds: [],
        completedQuizIds: [],
        passedQuizIds: [],
        completedQuizTitles: [],
        topicProgress: {},
      };
    }

    const totalAttempts = attempts.length;
    const passedAttempts = attempts.filter((a) => a.passed).length;
    const totalPercentage = attempts.reduce((acc, a) => acc + a.percentage, 0);
    const averageScore = Math.round((totalPercentage / totalAttempts) * 10) / 10;
    const highestScore = Math.max(...attempts.map((a) => a.percentage));
    const rewardedQuizIds = Array.from(
      new Set(
        attempts
          .filter((a) => a.rewardUnlocked || (a.totalQuestions > 0 && a.score === a.totalQuestions))
          .map((a) => a.quizId.toString())
      )
    );
    const chocolateRewards = rewardedQuizIds.length;
    const completedQuizIds = Array.from(new Set(attempts.map((a) => a.quizId.toString())));
    const passedQuizIds = Array.from(
      new Set(attempts.filter((a) => a.passed).map((a) => a.quizId.toString()))
    );
    const completedQuizTitles = Array.from(
      new Set(attempts.map((a) => a.quizTitle).filter(Boolean))
    );
    const topicProgress: Record<
      string,
      { attempts: number; passed: number; bestPercentage: number }
    > = {};

    for (const a of attempts) {
      const dom = String(a.domain || 'general');
      if (!topicProgress[dom]) {
        topicProgress[dom] = { attempts: 0, passed: 0, bestPercentage: 0 };
      }
      topicProgress[dom].attempts += 1;
      if (a.passed) topicProgress[dom].passed += 1;
      if (a.percentage > topicProgress[dom].bestPercentage) {
        topicProgress[dom].bestPercentage = a.percentage;
      }
    }

    return {
      totalAttempts,
      passedAttempts,
      averageScore,
      highestScore,
      chocolateRewards,
      rewardedQuizIds,
      completedQuizIds,
      passedQuizIds,
      completedQuizTitles,
      topicProgress,
    };
  }
}
