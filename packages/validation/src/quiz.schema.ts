import { z } from 'zod';

export const quizDomainSchema = z.enum([
  'gita',
  'chanakya',
  'upanishads',
  'ayurveda',
  'mahabharata',
  'ramayana',
  'panchatantra',
  'yoga',
  'general',
  'custom',
]);

export const quizDifficultySchema = z.enum(['beginner', 'intermediate', 'advanced']);

export const quizQuestionSchema = z
  .object({
    questionText: z.string().min(5, 'Question text must be at least 5 characters'),
    options: z
      .array(z.string().min(1))
      .min(2, 'At least 2 options are required')
      .max(6, 'Maximum 6 options allowed'),
    correctIndex: z.number().int().min(0, 'Correct index must be non-negative'),
    explanation: z.string().min(5, 'Explanation must be provided'),
    sourceRef: z.string().optional(),
  })
  .refine((data) => data.correctIndex < data.options.length, {
    message: 'Correct index must be within range of options',
    path: ['correctIndex'],
  });

export const createQuizSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200),
  description: z.string().max(1000).optional(),
  domain: quizDomainSchema,
  difficulty: quizDifficultySchema,
  questions: z.array(quizQuestionSchema).min(1, 'Quiz must have at least one question'),
  tags: z.array(z.string()).default([]),
  isActive: z.boolean().default(true),
  isDynamic: z.boolean().default(false),
});

export const submitQuizAnswerSchema = z.object({
  questionId: z.string().optional(),
  questionIndex: z.number().int().min(0, 'Question index must be non-negative'),
  selectedIndex: z.number().int().min(-1, 'Selected index must be -1 or a valid option index'),
});

export const submitQuizAttemptSchema = z.object({
  quizId: z.string().min(1, 'Quiz ID is required'),
  answers: z.array(submitQuizAnswerSchema).default([]),
  timeSpentSeconds: z.number().min(0).optional(),
  submissionStatus: z.enum(['submitted', 'timed_out']).optional(),
  startTimeMs: z.number().min(0).optional(),
  remainingSeconds: z.number().min(0).optional(),
  clientSubmissionId: z.string().max(128).optional(),
});

export const saveQuizSessionSchema = z.object({
  quizId: z.string().min(1, 'Quiz ID is required'),
  quizTopic: z.string().min(1, 'Quiz topic is required').max(300),
  currentQuestionIdx: z.number().int().min(0),
  selectedAnswers: z.record(z.string(), z.number().int().min(-1)).default({}),
  startTimeMs: z.number().int().min(0),
  deadlineMs: z.number().int().min(0),
  remainingSeconds: z.number().int().min(0),
});

export const generateDynamicQuizSchema = z.object({
  domain: quizDomainSchema,
  topic: z.string().max(200).optional(),
  difficulty: quizDifficultySchema.default('intermediate'),
  questionCount: z.number().int().min(1).max(20).default(5),
  language: z.enum(['en', 'hi', 'gu', 'sa']).default('en'),
  guru: z.string().optional(),
  excludeQuestionTexts: z.array(z.string().max(400)).max(150).optional(),
});

export const quizFilterSchema = z.object({
  domain: quizDomainSchema.optional(),
  difficulty: quizDifficultySchema.optional(),
  tag: z.string().optional(),
  search: z.string().max(100).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  page: z.coerce.number().int().min(1).default(1),
});
