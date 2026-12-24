export type QuizDomain =
  | 'gita'
  | 'chanakya'
  | 'upanishads'
  | 'ayurveda'
  | 'mahabharata'
  | 'ramayana'
  | 'panchatantra'
  | 'yoga'
  | 'general'
  | 'custom';

export type QuizDifficulty = 'beginner' | 'intermediate' | 'advanced';

export type QuizQuestionDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface QuizQuestionDTO {
  id?: string;
  difficulty?: QuizQuestionDifficulty;
  questionIndex?: number;
  questionText: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sourceRef?: string;
}

export interface QuizQuestionClientDTO {
  id?: string;
  questionIndex: number;
  questionText: string;
  options: string[];
  sourceRef?: string;
}

export interface QuizDTO {
  id: string;
  title: string;
  description?: string;
  domain: QuizDomain;
  difficulty: QuizDifficulty;
  questions: QuizQuestionDTO[];
  tags: string[];
  isActive: boolean;
  isDynamic?: boolean;
  ownerId?: string;
  isShared?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface QuizAnswerKeyDTO {
  questionIndex: number;
  correctIndex: number;
  explanation: string;
  sourceRef?: string;
}

export interface QuizClientDTO {
  id: string;
  title: string;
  description?: string;
  domain: QuizDomain;
  difficulty: QuizDifficulty;
  totalQuestions: number;
  questions: QuizQuestionClientDTO[];
  tags: string[];
  isDynamic?: boolean;
  ownerId?: string;
  isShared?: boolean;
  /** Returned strictly to the creator inside POST /quizzes/generate for local offline session evaluation. Never returned on GET endpoints. */
  localAnswerKey?: QuizAnswerKeyDTO[];
  createdAt?: string;
}

export interface QuizSummaryDTO {
  id: string;
  title: string;
  description?: string;
  domain: QuizDomain;
  difficulty: QuizDifficulty;
  questionCount: number;
  tags: string[];
  isActive: boolean;
  isDynamic?: boolean;
  ownerId?: string;
  isShared?: boolean;
  createdAt?: string;
}

export interface CreateQuizDTO {
  title: string;
  description?: string;
  domain: QuizDomain;
  difficulty: QuizDifficulty;
  questions: QuizQuestionDTO[];
  tags?: string[];
  isActive?: boolean;
  isDynamic?: boolean;
  ownerId?: string;
  isShared?: boolean;
}

export interface SubmitQuizAnswerInput {
  questionId?: string;
  questionIndex: number;
  selectedIndex: number;
}

export interface SubmitQuizAttemptInput {
  quizId: string;
  answers: SubmitQuizAnswerInput[];
  timeSpentSeconds?: number;
  submissionStatus?: 'submitted' | 'timed_out';
  startTimeMs?: number;
  remainingSeconds?: number;
  clientSubmissionId?: string;
}

export interface QuizSessionDTO {
  id: string;
  userId: string;
  quizId: string;
  quizTopic: string;
  currentQuestionIdx: number;
  selectedAnswers: Record<string, number>;
  startTime: string;
  expiresAt: string;
  remainingTimeSeconds: number;
  submissionStatus: 'in_progress' | 'submitted';
  updatedAt?: string;
}

export interface SaveQuizSessionInput {
  quizId: string;
  quizTopic: string;
  currentQuestionIdx: number;
  selectedAnswers: Record<string, number>;
  startTimeMs: number;
  deadlineMs: number;
  remainingSeconds: number;
}

export interface QuizAttemptAnswerResult {
  questionIndex: number;
  questionText: string;
  options: string[];
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
  sourceRef?: string;
}

export interface QuizAttemptDTO {
  id: string;
  userId?: string;
  quizId: string;
  quizTitle: string;
  quizTopic?: string;
  domain: QuizDomain;
  difficulty: QuizDifficulty;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  rewardUnlocked?: boolean;
  submissionStatus?: 'submitted' | 'timed_out';
  answers: QuizAttemptAnswerResult[];
  weakAreas: string[];
  timeSpentSeconds?: number;
  startTime?: string;
  remainingTimeSeconds?: number;
  completedAt: string;
}

export interface GenerateDynamicQuizInput {
  domain: QuizDomain;
  topic?: string;
  difficulty?: QuizDifficulty;
  questionCount?: number;
  language?: 'en' | 'hi' | 'gu' | 'sa';
  guru?: string;
  excludeQuestionTexts?: string[];
}

export interface QuizFilterParams {
  domain?: QuizDomain;
  difficulty?: QuizDifficulty;
  tag?: string;
  search?: string;
  limit?: number;
  page?: number;
}
