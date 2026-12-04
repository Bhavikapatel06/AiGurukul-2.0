import { Schema, model, Document, Model, Types } from 'mongoose';
import { QuizSessionDTO } from '@ai-gurukul/types';

export interface IQuizSessionDocument extends Document {
  userId: Types.ObjectId;
  quizId: string;
  quizTopic: string;
  currentQuestionIdx: number;
  selectedAnswers: Record<string, number>;
  startTime: Date;
  expiresAt: Date;
  remainingTimeSeconds: number;
  submissionStatus: 'in_progress' | 'submitted';
  createdAt: Date;
  updatedAt: Date;
  toDTO(): QuizSessionDTO;
}

export const QuizSessionSchema = new Schema<IQuizSessionDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    quizId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    quizTopic: {
      type: String,
      required: true,
      trim: true,
    },
    currentQuestionIdx: {
      type: Number,
      default: 0,
      min: 0,
    },
    selectedAnswers: {
      type: Schema.Types.Mixed,
      default: {},
    },
    startTime: {
      type: Date,
      required: true,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },
    remainingTimeSeconds: {
      type: Number,
      required: true,
      min: 0,
    },
    submissionStatus: {
      type: String,
      enum: ['in_progress', 'submitted'],
      default: 'in_progress',
      index: true,
    },
  },
  {
    timestamps: true,
    collection: 'quiz_sessions',
  }
);

QuizSessionSchema.index({ userId: 1, quizId: 1 }, { unique: true });
QuizSessionSchema.index({ userId: 1, submissionStatus: 1, expiresAt: -1 });

QuizSessionSchema.methods.toDTO = function (this: IQuizSessionDocument): QuizSessionDTO {
  const answers: Record<string, number> = {};
  if (this.selectedAnswers && typeof this.selectedAnswers === 'object') {
    for (const [k, v] of Object.entries(this.selectedAnswers)) {
      if (typeof v === 'number') {
        answers[k] = v;
      }
    }
  }
  return {
    id: this._id.toString(),
    userId: this.userId.toString(),
    quizId: this.quizId,
    quizTopic: this.quizTopic,
    currentQuestionIdx: this.currentQuestionIdx,
    selectedAnswers: answers,
    startTime: this.startTime.toISOString(),
    expiresAt: this.expiresAt.toISOString(),
    remainingTimeSeconds: Math.max(
      0,
      Math.min(this.remainingTimeSeconds, Math.ceil((this.expiresAt.getTime() - Date.now()) / 1000))
    ),
    submissionStatus: this.submissionStatus,
    updatedAt: this.updatedAt?.toISOString(),
  };
};

export const QuizSessionModel: Model<IQuizSessionDocument> = model<IQuizSessionDocument>(
  'QuizSession',
  QuizSessionSchema
);
