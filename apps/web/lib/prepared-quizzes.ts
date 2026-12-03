'use client';

import {
  CANONICAL_SEED_QUIZZES,
  CreateQuizDTO,
  QuizAnswerKeyDTO,
  QuizDomain,
} from '@ai-gurukul/types';

export interface PreparedQuizSummary {
  id: string;
  title: string;
  description?: string;
  domain: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  questionCount: number;
  tags: string[];
  isDynamic?: boolean;
}

export interface PreparedQuestionClient {
  id?: string;
  questionIndex: number;
  questionText: string;
  options: string[];
  sourceRef?: string;
}

export interface PreparedActiveQuiz {
  id: string;
  title: string;
  description?: string;
  domain: string;
  difficulty: string;
  totalQuestions: number;
  questions: PreparedQuestionClient[];
  isDynamic?: boolean;
}

export interface EvaluatedAnswerResult {
  questionIndex: number;
  questionText: string;
  options: string[];
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
  sourceRef?: string;
}

export interface EvaluatedQuizAttemptResult {
  id: string;
  quizId: string;
  quizTitle: string;
  quizTopic?: string;
  domain: string;
  difficulty: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  rewardUnlocked?: boolean;
  answers: EvaluatedAnswerResult[];
  weakAreas: string[];
  timeSpentSeconds?: number;
  completedAt: string;
  isOfflineLocal?: boolean;
}

export function makeLocalPreparedQuizId(quiz: CreateQuizDTO, index: number): string {
  const slug = quiz.questions[0]?.id
    ? quiz.questions[0].id.replace(/-q\d+$/, '')
    : `${quiz.domain}-${index + 1}`;
  return `local:${slug}`;
}

export const PREPARED_QUIZ_ENTRIES = CANONICAL_SEED_QUIZZES.map((quiz, index) => ({
  localId: makeLocalPreparedQuizId(quiz, index),
  quiz,
}));

export function getPreparedQuizSummaries(filters?: {
  domain?: string;
  difficulty?: string;
  search?: string;
}): PreparedQuizSummary[] {
  const domain = filters?.domain;
  const difficulty = filters?.difficulty;
  const search = filters?.search?.trim().toLowerCase();

  if (domain === 'custom') {
    return [];
  }

  return PREPARED_QUIZ_ENTRIES.filter(({ quiz }) => {
    if (domain && domain !== 'all' && quiz.domain !== domain) return false;
    if (difficulty && difficulty !== 'all' && quiz.difficulty !== difficulty) return false;
    if (search) {
      const hay = `${quiz.title} ${quiz.description || ''} ${(quiz.tags || []).join(' ')}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  }).map(({ localId, quiz }) => ({
    id: localId,
    title: quiz.title,
    description: quiz.description,
    domain: quiz.domain,
    difficulty: quiz.difficulty,
    questionCount: quiz.questions.length,
    tags: [...(quiz.tags || [])],
    isDynamic: false,
  }));
}

export function findPreparedQuizEntry(
  quizIdOrTitle?: string,
  fallbackTitle?: string
): { localId: string; quiz: CreateQuizDTO } | undefined {
  if (!quizIdOrTitle && !fallbackTitle) return undefined;
  return PREPARED_QUIZ_ENTRIES.find(
    ({ localId, quiz }) =>
      localId === quizIdOrTitle ||
      quiz.title === quizIdOrTitle ||
      (fallbackTitle && quiz.title === fallbackTitle)
  );
}

export function toClientQuizAndKey(
  quizId: string,
  quiz: CreateQuizDTO
): {
  activeQuiz: PreparedActiveQuiz;
  answerKey: QuizAnswerKeyDTO[];
} {
  return {
    activeQuiz: {
      id: quizId,
      title: quiz.title,
      description: quiz.description,
      domain: quiz.domain,
      difficulty: quiz.difficulty,
      totalQuestions: quiz.questions.length,
      isDynamic: Boolean(quiz.isDynamic),
      questions: quiz.questions.map((q, idx) => ({
        id: q.id || `${quizId}-q${idx + 1}`,
        questionIndex: idx,
        questionText: q.questionText,
        options: [...q.options],
        sourceRef: q.sourceRef,
      })),
    },
    answerKey: quiz.questions.map((q, idx) => ({
      questionIndex: idx,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      sourceRef: q.sourceRef,
    })),
  };
}

export function evaluateQuizLocally(params: {
  quiz: PreparedActiveQuiz;
  answerKey: QuizAnswerKeyDTO[];
  selectedAnswers: Record<number, number>;
  elapsedSeconds: number;
}): EvaluatedQuizAttemptResult {
  const { quiz, answerKey, selectedAnswers, elapsedSeconds } = params;
  const keyMap = new Map<number, QuizAnswerKeyDTO>();
  for (const item of answerKey) {
    keyMap.set(item.questionIndex, item);
  }

  let score = 0;
  const weakAreas: string[] = [];
  const answers: EvaluatedAnswerResult[] = quiz.questions.map((q, idx) => {
    const key = keyMap.get(idx);
    const correctIndex = key ? key.correctIndex : 0;
    const rawSelected = Object.prototype.hasOwnProperty.call(selectedAnswers, idx)
      ? selectedAnswers[idx]
      : -1;
    const selectedIndex =
      typeof rawSelected === 'number' && rawSelected >= 0 && rawSelected < q.options.length
        ? rawSelected
        : -1;
    const isCorrect = selectedIndex === correctIndex;

    if (isCorrect) {
      score++;
    } else {
      const ref = key?.sourceRef || q.sourceRef || `${String(quiz.domain).toUpperCase()} Q${idx + 1}`;
      if (!weakAreas.includes(ref)) {
        weakAreas.push(ref);
      }
    }

    return {
      questionIndex: idx,
      questionText: q.questionText,
      options: [...q.options],
      selectedIndex,
      correctIndex,
      isCorrect,
      explanation: key?.explanation || 'Review the scriptural commentary for deeper reflection.',
      sourceRef: key?.sourceRef || q.sourceRef,
    };
  });

  const totalQuestions = quiz.questions.length;
  const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
  const passed = percentage >= 60;
  const rewardUnlocked = totalQuestions > 0 && score === totalQuestions;

  return {
    id: `local-attempt-${Date.now()}`,
    quizId: quiz.id,
    quizTitle: quiz.title,
    quizTopic: quiz.domain as QuizDomain,
    domain: quiz.domain,
    difficulty: quiz.difficulty,
    score,
    totalQuestions,
    percentage,
    passed,
    rewardUnlocked,
    answers,
    weakAreas,
    timeSpentSeconds: Math.max(0, elapsedSeconds),
    completedAt: new Date().toISOString(),
    isOfflineLocal: true,
  };
}
