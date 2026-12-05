import {
  BaseRepository,
  IQuizDocument,
  QuizModel,
  seedCanonicalQuizzes,
} from '@ai-gurukul/database';
import { CreateQuizDTO, QuizFilterParams } from '@ai-gurukul/types';
import { FilterQuery, Types } from 'mongoose';

export class QuizRepository extends BaseRepository<IQuizDocument> {
  constructor() {
    super(QuizModel);
  }

  public async ensureSeeded(): Promise<number> {
    return seedCanonicalQuizzes(this.model);
  }

  public async findFiltered(
    params: QuizFilterParams,
    viewerUserId?: string,
    viewerRole?: string
  ): Promise<{ quizzes: IQuizDocument[]; total: number }> {
    const andConditions: FilterQuery<IQuizDocument>[] = [{ isActive: true }];
    const hasValidViewer = Boolean(viewerUserId && Types.ObjectId.isValid(viewerUserId));

    // Strict ownership / visibility boundary
    if (params.domain === 'custom') {
      if (!hasValidViewer) {
        return { quizzes: [], total: 0 };
      }
      andConditions.push({
        ownerId: new Types.ObjectId(viewerUserId),
      });
      andConditions.push({
        $or: [
          { domain: 'custom' },
          { isDynamic: true },
          { tags: { $in: ['user-created', 'custom', 'your-quiz'] } },
        ],
      });
    } else {
      if (hasValidViewer) {
        if (viewerRole !== 'admin') {
          andConditions.push({
            $or: [
              { isDynamic: { $ne: true }, isShared: { $ne: false } },
              { ownerId: new Types.ObjectId(viewerUserId) },
            ],
          });
        }
      } else {
        andConditions.push({
          isDynamic: { $ne: true },
          isShared: { $ne: false },
        });
      }

      if (params.domain) {
        andConditions.push({ domain: params.domain });
      }
    }

    if (params.difficulty) {
      andConditions.push({ difficulty: params.difficulty });
    }

    if (params.tag) {
      andConditions.push({ tags: { $in: [params.tag.toLowerCase()] } });
    }

    if (params.search && params.search.trim()) {
      const escaped = params.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      andConditions.push({ $or: [{ title: regex }, { description: regex }] });
    }

    const filter: FilterQuery<IQuizDocument> =
      andConditions.length === 1 ? andConditions[0] : { $and: andConditions };

    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, Math.min(100, params.limit || 20));
    const skip = (page - 1) * limit;

    const [quizzes, total] = await Promise.all([
      this.model.find(filter).sort({ domain: 1, title: 1 }).skip(skip).limit(limit).exec(),
      this.model.countDocuments(filter).exec(),
    ]);

    return { quizzes, total };
  }

  public async findByCanonicalRef(ref: string): Promise<IQuizDocument | null> {
    if (!ref) return null;
    const normalizedTitle = ref.startsWith('local:') ? ref.slice('local:'.length) : ref;
    return this.model
      .findOne({
        isActive: true,
        isDynamic: { $ne: true },
        $or: [{ title: normalizedTitle }, { 'questions.id': ref }],
      })
      .exec();
  }

  public async createQuiz(data: CreateQuizDTO): Promise<IQuizDocument> {
    const isShared =
      data.isShared !== undefined ? data.isShared : data.isDynamic ? false : true;
    const quiz = new this.model({
      title: data.title,
      description: data.description,
      domain: data.domain,
      difficulty: data.difficulty,
      questions: data.questions,
      tags: data.tags || [],
      isActive: data.isActive !== undefined ? data.isActive : true,
      isDynamic: data.isDynamic || false,
      ownerId:
        data.ownerId && Types.ObjectId.isValid(data.ownerId)
          ? new Types.ObjectId(data.ownerId)
          : undefined,
      isShared,
    });
    return quiz.save();
  }

  public async findUserDynamicQuestionTexts(userId: string): Promise<string[]> {
    if (!Types.ObjectId.isValid(userId)) return [];
    const docs = await this.model
      .find({ ownerId: new Types.ObjectId(userId), isDynamic: true })
      .select('questions.questionText')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean()
      .exec();

    const texts: string[] = [];
    for (const d of docs) {
      if (Array.isArray(d.questions)) {
        for (const q of d.questions) {
          if (q?.questionText) texts.push(String(q.questionText));
        }
      }
    }
    return texts;
  }
}
