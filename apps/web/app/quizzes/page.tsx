'use client';

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Clock, FileCheck2, Coins, Check, Search, Award, Plus, ChevronDown } from 'lucide-react';
import { VedicDomainIcon } from '../../components/icons/VedicIcons';
import { QuizAnswerKeyDTO } from '@ai-gurukul/types';
import { apiClient } from '../../lib/api';
import { trackActivity } from '../../lib/activity';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../lib/language';
import { clearClientQuizSessionsAndCache } from '../../lib/session-cleanup';
import {
  getPreparedQuizSummaries,
  findPreparedQuizEntry,
  toClientQuizAndKey,
  evaluateQuizLocally,
} from '../../lib/prepared-quizzes';
import {
  QuizLanguage,
  DOMAIN_LABELS_I18N,
  DIFFICULTY_LABELS_I18N,
  QUIZ_UI_STRINGS,
} from '../../lib/quiz-i18n';
import {
  localizeQuizSummaryText,
  localizeQuestionForView,
} from '../../lib/prepared-quizzes-hi';

interface QuizSummary {
  id: string;
  title: string;
  description?: string;
  domain: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  questionCount: number;
  durationMinutes?: number;
  rewardCoins?: number;
  tags: string[];
  isDynamic?: boolean;
}

function getQuizHeritageAccent(domain: string): string {
  switch (domain) {
    case 'ayurveda':
      return '#5C7C59';
    case 'gita':
    case 'mahabharata':
      return '#B05E3B';
    case 'ramayana':
    case 'upanishads':
    case 'general':
      return '#B88B3E';
    default:
      return '#51607A';
  }
}

function getQuizDarkMutedAccent(domain: string): string {
  switch (domain) {
    case 'ayurveda':
      return 'rgba(92, 134, 104, 0.50)';
    case 'chanakya':
      return 'rgba(158, 122, 74, 0.50)';
    case 'gita':
    case 'mahabharata':
      return 'rgba(156, 86, 62, 0.50)';
    case 'upanishads':
    case 'ramayana':
    case 'general':
      return 'rgba(166, 132, 68, 0.48)';
    case 'panchatantra':
    case 'yoga':
    default:
      return 'rgba(124, 128, 142, 0.45)';
  }
}

const QUIZ_CATEGORY_SELECT_KEYS = [
  'all',
  'custom',
  'gita',
  'chanakya',
  'upanishads',
  'ayurveda',
  'mahabharata',
  'ramayana',
  'panchatantra',
  'yoga',
] as const;

interface QuestionClient {
  id?: string;
  questionIndex: number;
  questionText: string;
  options: string[];
  sourceRef?: string;
}

const QUIZ_TIME_LIMIT_SECONDS = 120;
const getActiveQuizIdKey = (userId: string) => `aigurukul_active_quiz_id_v2_${userId}`;
const getQuizSessionKey = (userId: string, quizId: string) =>
  `aigurukul_quiz_session_v2_${userId}_${quizId}`;
const getOfflineProgressKey = (userId: string) => `aigurukul_quiz_progress_v2_${userId}`;

interface PersistedQuizSession {
  userId: string;
  quizId: string;
  quizData?: ActiveQuiz;
  answerKey?: QuizAnswerKeyDTO[];
  startTimeMs: number;
  deadlineMs: number;
  selectedAnswers: Record<number, number>;
  currentQuestionIdx: number;
}

interface BackendQuizSessionDTO {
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
}

function formatApiErrorMessage(err?: {
  code?: string;
  message?: string;
  details?: any;
}): string {
  if (!err) return 'Failed to process quiz request';
  const details = err.details;
  if (details && typeof details === 'object') {
    const fieldMsgs: string[] = [];
    if (details.fieldErrors && typeof details.fieldErrors === 'object') {
      for (const [field, msgs] of Object.entries(details.fieldErrors)) {
        if (Array.isArray(msgs) && msgs.length > 0) {
          fieldMsgs.push(`${field}: ${msgs.join(', ')}`);
        }
      }
    }
    if (Array.isArray(details.formErrors) && details.formErrors.length > 0) {
      fieldMsgs.push(...details.formErrors.map(String));
    }
    if (fieldMsgs.length > 0) {
      return `${err.message || 'Validation error'} (${fieldMsgs.join('; ')})`;
    }
  }
  return err.message || 'Failed to process quiz request';
}

interface ActiveQuiz {
  id: string;
  title: string;
  description?: string;
  domain: string;
  difficulty: string;
  totalQuestions: number;
  questions: QuestionClient[];
  isDynamic?: boolean;
  localAnswerKey?: QuizAnswerKeyDTO[];
}

interface AttemptAnswerResult {
  questionIndex: number;
  questionText: string;
  options: string[];
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
  sourceRef?: string;
}

interface QuizBestScore {
  score: number;
  totalQuestions: number;
  percentage: number;
}

interface UserQuizStats {
  totalAttempts: number;
  passedAttempts: number;
  averageScore: number;
  highestScore: number;
  chocolateRewards: number;
  rewardedQuizIds?: string[];
  completedQuizIds: string[];
  passedQuizIds: string[];
  completedQuizTitles: string[];
  bestScoresByQuiz?: Record<string, QuizBestScore>;
}

interface QuizAttemptResult {
  id: string;
  quizId: string;
  quizTitle: string;
  domain: string;
  difficulty: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  answers: AttemptAnswerResult[];
  weakAreas: string[];
  timeSpentSeconds?: number;
  completedAt: string;
}

export default function QuizzesPage() {
  const { user } = useAuth();
  const activeUserId = user?.id || null;
  const activeUserIdRef = useRef<string | null>(activeUserId);
  const authEpochRef = useRef<number>(0);

  const [quizzes, setQuizzes] = useState<QuizSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDomain, setSelectedDomain] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Active Quiz State
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuiz | null>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [remainingSeconds, setRemainingSeconds] = useState<number>(QUIZ_TIME_LIMIT_SECONDS);
  const [quizDeadlineMs, setQuizDeadlineMs] = useState<number | null>(null);
  const [autoSubmitted, setAutoSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showExitConfirmModal, setShowExitConfirmModal] = useState(false);
  const quizRunnerRef = useRef<HTMLDivElement | null>(null);
  const hasSubmittedRef = useRef<boolean>(false);
  const activeAnswerKeyRef = useRef<QuizAnswerKeyDTO[] | null>(null);
  const quizStartTimeMsRef = useRef<number>(Date.now());
  const submissionIdRef = useRef<string>('');
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressRestoreRef = useRef<boolean>(false);
  const exitedQuizIdsRef = useRef<Set<string>>(new Set());
  const hasPushedQuizHistoryRef = useRef<boolean>(false);
  const activeQuizRef = useRef<ActiveQuiz | null>(null);
  const selectedAnswersRef = useRef<Record<number, number>>({});

  // Results & User Stats State (strictly isolated per authenticated user)
  const [attemptResult, setAttemptResult] = useState<QuizAttemptResult | null>(null);
  const attemptResultRef = useRef<QuizAttemptResult | null>(null);
  const [reviewExpanded, setReviewExpanded] = useState(false);
  const [userQuizStats, setUserQuizStats] = useState<UserQuizStats | null>(null);

  activeQuizRef.current = activeQuiz;
  selectedAnswersRef.current = selectedAnswers;
  attemptResultRef.current = attemptResult;

  // Global Language State synced across website
  const { lang: quizLang, setLang } = useLanguage();
  const t = QUIZ_UI_STRINGS[quizLang];
  const domainLabels = DOMAIN_LABELS_I18N[quizLang];
  const difficultyLabels = DIFFICULTY_LABELS_I18N[quizLang];

  // Dynamic Quiz Modal State
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [genDomain, setGenDomain] = useState('gita');
  const [genGuru, setGenGuru] = useState('');
  const [genTopic, setGenTopic] = useState('');
  const [genDifficulty, setGenDifficulty] = useState<'beginner' | 'intermediate'>('beginner');
  const [genLanguage, setGenLanguage] = useState<QuizLanguage>(quizLang);
  const [genCount, setGenCount] = useState(5);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setGenLanguage(quizLang);
  }, [quizLang]);

  const clearPersistedQuizSession = useCallback(
    (quizId?: string, targetUserId?: string | null) => {
      if (typeof window === 'undefined') return;
      const uid = targetUserId ?? activeUserIdRef.current;
      try {
        localStorage.removeItem('aigurukul_active_quiz_id');
        if (uid) {
          if (quizId) {
            localStorage.removeItem(getQuizSessionKey(uid, quizId));
          }
          localStorage.removeItem(getActiveQuizIdKey(uid));
        }
      } catch {
        // ignore storage errors
      }
    },
    []
  );

  const persistQuizSession = useCallback(
    (
      quiz: ActiveQuiz,
      deadlineMs: number,
      answers: Record<number, number>,
      qIdx: number,
      startTimeMs: number,
      answerKey?: QuizAnswerKeyDTO[] | null
    ) => {
      if (typeof window === 'undefined') return;
      const uid = activeUserIdRef.current;
      if (!uid) return;
      try {
        const sanitizedQuiz: ActiveQuiz = {
          id: quiz.id,
          title: quiz.title,
          description: quiz.description,
          domain: quiz.domain,
          difficulty: quiz.difficulty,
          totalQuestions: quiz.totalQuestions,
          questions: quiz.questions,
          isDynamic: quiz.isDynamic,
        };
        const payload: PersistedQuizSession = {
          userId: uid,
          quizId: quiz.id,
          quizData: sanitizedQuiz,
          answerKey: answerKey || undefined,
          startTimeMs,
          deadlineMs,
          selectedAnswers: answers,
          currentQuestionIdx: qIdx,
        };
        localStorage.setItem(getQuizSessionKey(uid, quiz.id), JSON.stringify(payload));
        localStorage.setItem(getActiveQuizIdKey(uid), quiz.id);
      } catch {
        // ignore storage errors
      }
    },
    []
  );

  // Strict User-Wise Isolation: reset all in-memory & active quiz state whenever user changes or logs out
  useEffect(() => {
    const prevUid = activeUserIdRef.current;
    if (prevUid !== activeUserId) {
      authEpochRef.current += 1;
      activeUserIdRef.current = activeUserId;
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
      suppressRestoreRef.current = false;
      exitedQuizIdsRef.current.clear();
      hasPushedQuizHistoryRef.current = false;
      activeAnswerKeyRef.current = null;
      hasSubmittedRef.current = false;
      submissionIdRef.current = '';
      setShowExitConfirmModal(false);
      setActiveQuiz(null);
      setAttemptResult(null);
      setReviewExpanded(false);
      setSelectedAnswers({});
      setCurrentQuestionIdx(0);
      setQuizDeadlineMs(null);
      setRemainingSeconds(QUIZ_TIME_LIMIT_SECONDS);
      setAutoSubmitted(false);
      setIsSubmitting(false);
      setErrorMsg('');
      setShowGenerateModal(false);
      setQuizzes([]);
      setUserQuizStats(null);
    }
  }, [activeUserId]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleExplicitLogout = (e: Event) => {
      const detail = (e as CustomEvent<{ previousUserId?: string }>).detail;
      authEpochRef.current += 1;
      activeUserIdRef.current = null;
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
      clearClientQuizSessionsAndCache(detail?.previousUserId);
      suppressRestoreRef.current = false;
      exitedQuizIdsRef.current.clear();
      hasPushedQuizHistoryRef.current = false;
      activeAnswerKeyRef.current = null;
      hasSubmittedRef.current = false;
      submissionIdRef.current = '';
      setShowExitConfirmModal(false);
      setActiveQuiz(null);
      setAttemptResult(null);
      setReviewExpanded(false);
      setSelectedAnswers({});
      setCurrentQuestionIdx(0);
      setQuizDeadlineMs(null);
      setRemainingSeconds(QUIZ_TIME_LIMIT_SECONDS);
      setAutoSubmitted(false);
      setIsSubmitting(false);
      setErrorMsg('');
      setShowGenerateModal(false);
      setQuizzes([]);
      setUserQuizStats(null);
    };
    window.addEventListener('aigurukul_user_logout', handleExplicitLogout);
    return () => window.removeEventListener('aigurukul_user_logout', handleExplicitLogout);
  }, []);

  // Load strictly the current authenticated user's own progress & completion stats
  const loadUserStats = useCallback(async () => {
    const uid = activeUserIdRef.current;
    const epoch = authEpochRef.current;
    if (!uid) {
      setUserQuizStats(null);
      return;
    }

    const readLocalUserOfflineStats = (): {
      completedIds: string[];
      rewardedIds: string[];
      completedTitles: string[];
      chocolateCount: number;
      attemptsCount: number;
      bestScoresByQuiz: Record<string, QuizBestScore>;
    } => {
      if (typeof window === 'undefined') {
        return {
          completedIds: [],
          rewardedIds: [],
          completedTitles: [],
          chocolateCount: 0,
          attemptsCount: 0,
          bestScoresByQuiz: {},
        };
      }
      try {
        const raw = localStorage.getItem(getOfflineProgressKey(uid));
        const parsed = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(parsed)) {
          return {
            completedIds: [],
            rewardedIds: [],
            completedTitles: [],
            chocolateCount: 0,
            attemptsCount: 0,
            bestScoresByQuiz: {},
          };
        }
        const completedIds = Array.from(
          new Set(parsed.map((p: any) => String(p?.quizId || '')).filter(Boolean))
        );
        const rewardedIds = Array.from(
          new Set(
            parsed
              .filter((p: any) => Boolean(p?.rewardUnlocked))
              .map((p: any) => String(p?.quizId || ''))
              .filter(Boolean)
          )
        );
        const completedTitles = Array.from(
          new Set(parsed.map((p: any) => String(p?.quizTitle || '')).filter(Boolean))
        );
        const bestScoresByQuiz: Record<string, QuizBestScore> = {};
        for (const p of parsed) {
          const pct = Number(p?.percentage);
          const sc = Number(p?.score);
          const tot = Number(p?.totalQuestions);
          if (!Number.isFinite(pct) || !Number.isFinite(sc) || !Number.isFinite(tot) || tot <= 0) {
            continue;
          }
          for (const key of [String(p?.quizId || ''), String(p?.quizTitle || '')]) {
            if (!key) continue;
            const prevBest = bestScoresByQuiz[key];
            if (!prevBest || pct > prevBest.percentage || (pct === prevBest.percentage && sc > prevBest.score)) {
              bestScoresByQuiz[key] = { score: sc, totalQuestions: tot, percentage: Math.round(pct) };
            }
          }
        }
        const chocolateCount = rewardedIds.length;
        return {
          completedIds,
          rewardedIds,
          completedTitles,
          chocolateCount,
          attemptsCount: parsed.length,
          bestScoresByQuiz,
        };
      } catch {
        return {
          completedIds: [],
          rewardedIds: [],
          completedTitles: [],
          chocolateCount: 0,
          attemptsCount: 0,
          bestScoresByQuiz: {},
        };
      }
    };

    const offline = readLocalUserOfflineStats();

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      if (authEpochRef.current !== epoch || activeUserIdRef.current !== uid) return;
      setUserQuizStats({
        totalAttempts: offline.attemptsCount,
        passedAttempts: offline.attemptsCount,
        averageScore: 0,
        highestScore: 0,
        chocolateRewards: offline.chocolateCount,
        rewardedQuizIds: offline.rewardedIds,
        completedQuizIds: offline.completedIds,
        passedQuizIds: offline.completedIds,
        completedQuizTitles: offline.completedTitles,
        bestScoresByQuiz: offline.bestScoresByQuiz,
      });
      return;
    }

    try {
      const res = await apiClient<UserQuizStats>('/quizzes/stats/me');
      if (authEpochRef.current !== epoch || activeUserIdRef.current !== uid) return;
      if (res.success && res.data) {
        const mergedRewardedIds = Array.from(
          new Set([...(res.data.rewardedQuizIds || []), ...offline.rewardedIds])
        );
        setUserQuizStats({
          ...res.data,
          rewardedQuizIds: mergedRewardedIds,
          completedQuizIds: Array.from(
            new Set([...(res.data.completedQuizIds || []), ...offline.completedIds])
          ),
          passedQuizIds: Array.from(
            new Set([...(res.data.passedQuizIds || []), ...offline.completedIds])
          ),
          completedQuizTitles: Array.from(
            new Set([...(res.data.completedQuizTitles || []), ...offline.completedTitles])
          ),
          chocolateRewards: Math.max(res.data.chocolateRewards || 0, mergedRewardedIds.length),
          bestScoresByQuiz: offline.bestScoresByQuiz,
        });
      }
    } catch {
      if (authEpochRef.current !== epoch || activeUserIdRef.current !== uid) return;
      setUserQuizStats({
        totalAttempts: offline.attemptsCount,
        passedAttempts: offline.attemptsCount,
        averageScore: 0,
        highestScore: 0,
        chocolateRewards: offline.chocolateCount,
        rewardedQuizIds: offline.rewardedIds,
        completedQuizIds: offline.completedIds,
        passedQuizIds: offline.completedIds,
        completedQuizTitles: offline.completedTitles,
        bestScoresByQuiz: offline.bestScoresByQuiz,
      });
    }
  }, []);

  useEffect(() => {
    void loadUserStats();
  }, [loadUserStats, activeUserId]);

  // Fetch quizzes list (Online API with offline Mode A Prepared Quiz fallback)
  const loadQuizzes = useCallback(async () => {
    const epoch = authEpochRef.current;
    setLoading(true);
    setErrorMsg('');

    const fallbackPrepared = () =>
      getPreparedQuizSummaries({
        domain: selectedDomain,
        difficulty: selectedDifficulty,
        search: searchQuery,
      });

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      if (authEpochRef.current === epoch) {
        setQuizzes(fallbackPrepared());
        setLoading(false);
      }
      return;
    }

    try {
      let endpoint = '/quizzes?limit=100';
      if (selectedDomain === 'custom') {
        endpoint += '&domain=custom';
      } else if (selectedDomain !== 'all') {
        endpoint += `&domain=${selectedDomain}`;
      }
      if (selectedDifficulty !== 'all') endpoint += `&difficulty=${selectedDifficulty}`;
      if (searchQuery.trim()) endpoint += `&search=${encodeURIComponent(searchQuery.trim())}`;

      const res = await apiClient<QuizSummary[]>(endpoint);
      if (authEpochRef.current !== epoch) return;

      if (res.success && res.data) {
        setQuizzes(res.data);
      } else if (res.error?.code === 'NETWORK_ERROR') {
        setQuizzes(fallbackPrepared());
      } else {
        setErrorMsg(formatApiErrorMessage(res.error));
      }
    } catch {
      if (authEpochRef.current !== epoch) return;
      setQuizzes(fallbackPrepared());
    } finally {
      if (authEpochRef.current === epoch) {
        setLoading(false);
      }
    }
  }, [selectedDomain, selectedDifficulty, searchQuery]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadQuizzes();
    }, searchQuery.trim() ? 180 : 0);
    return () => window.clearTimeout(timer);
  }, [loadQuizzes, activeUserId, searchQuery]);

  const visibleQuizzes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return quizzes;
    return quizzes.filter((quiz) => {
      const isUserCreated = Boolean(
        quiz.isDynamic ||
          quiz.domain === 'custom' ||
          quiz.tags?.includes('user-created') ||
          quiz.tags?.includes('custom') ||
          quiz.tags?.includes('your-quiz')
      );
      const loc = localizeQuizSummaryText(quiz.title, quiz.description, quizLang, isUserCreated);
      const domainLbl = (domainLabels[quiz.domain]?.label || '').toLowerCase();
      return (
        quiz.title.toLowerCase().includes(q) ||
        (quiz.description || '').toLowerCase().includes(q) ||
        loc.title.toLowerCase().includes(q) ||
        (loc.description || '').toLowerCase().includes(q) ||
        domainLbl.includes(q) ||
        (quiz.tags || []).some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [quizzes, searchQuery, quizLang, domainLabels]);

  // Sync answer & question navigation edits to user-scoped persisted session (local + backend)
  useEffect(() => {
    if (!activeQuiz || attemptResult || !quizDeadlineMs || !activeUserId) return;
    persistQuizSession(
      activeQuiz,
      quizDeadlineMs,
      selectedAnswers,
      currentQuestionIdx,
      quizStartTimeMsRef.current,
      activeAnswerKeyRef.current
    );

    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current);
    }
    syncTimerRef.current = setTimeout(() => {
      if (suppressRestoreRef.current || !activeQuizRef.current) return;
      const rem = Math.max(0, Math.ceil((quizDeadlineMs - Date.now()) / 1000));
      const serializableAnswers: Record<string, number> = {};
      for (const [k, v] of Object.entries(selectedAnswers)) {
        serializableAnswers[String(k)] = v;
      }
      void apiClient('/quizzes/sessions', {
        method: 'PUT',
        body: JSON.stringify({
          quizId: activeQuiz.id,
          quizTopic: activeQuiz.title,
          currentQuestionIdx,
          selectedAnswers: serializableAnswers,
          startTimeMs: quizStartTimeMsRef.current,
          deadlineMs: quizDeadlineMs,
          remainingSeconds: rem,
        }),
      }).catch(() => {});
    }, 350);

    return () => {
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
    };
  }, [
    activeQuiz,
    attemptResult,
    quizDeadlineMs,
    selectedAnswers,
    currentQuestionIdx,
    activeUserId,
    persistQuizSession,
  ]);

  // Submit Answer & Attempt (Mode A & Mode B local scoring + backend persistence when online)
  const submitQuizAttempt = useCallback(
    async (
      quiz: ActiveQuiz,
      answersSnapshot: Record<number, number>,
      elapsedSeconds: number,
      isAuto = false
    ) => {
      if (hasSubmittedRef.current) return;
      hasSubmittedRef.current = true;
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
      setIsSubmitting(true);
      if (isAuto) setAutoSubmitted(true);
      setErrorMsg('');

      const uid = activeUserIdRef.current;
      const submitEpoch = authEpochRef.current;
      const safeElapsed = Math.max(0, Math.round(elapsedSeconds));
      const remainingAtSubmit = Math.max(0, QUIZ_TIME_LIMIT_SECONDS - safeElapsed);

      if (!submissionIdRef.current) {
        submissionIdRef.current = `${uid || 'user'}-${quiz.id}-${Date.now()}`;
      }
      const clientSubmissionId = submissionIdRef.current;

      // Normalize full 0..N-1 payload (-1 for unanswered) & validate client-side before sending
      const answersPayload = quiz.questions.map((q, idx) => {
        const raw = Object.prototype.hasOwnProperty.call(answersSnapshot, idx)
          ? answersSnapshot[idx]
          : -1;
        const selectedIndex =
          typeof raw === 'number' && Number.isInteger(raw) && raw >= 0 && raw < q.options.length
            ? raw
            : -1;
        return {
          questionIndex: idx,
          questionId: q.id,
          selectedIndex,
        };
      });

      const isPayloadValid =
        typeof quiz.id === 'string' &&
        quiz.id.trim().length > 0 &&
        answersPayload.every(
          (a) =>
            Number.isInteger(a.questionIndex) &&
            a.questionIndex >= 0 &&
            Number.isInteger(a.selectedIndex) &&
            a.selectedIndex >= -1
        );

      if (!isPayloadValid) {
        hasSubmittedRef.current = false;
        setIsSubmitting(false);
        setErrorMsg('Quiz submission payload failed validation. Please verify your selections.');
        return;
      }

      // Resolve local answer key (Mode A prepared quiz OR Mode B session answer key)
      let localKey = activeAnswerKeyRef.current;
      if (!localKey || localKey.length !== quiz.questions.length) {
        const prepMatch = findPreparedQuizEntry(quiz.id, quiz.title);
        if (prepMatch) {
          localKey = prepMatch.quiz.questions.map((q, idx) => ({
            questionIndex: idx,
            correctIndex: q.correctIndex,
            explanation: q.explanation,
            sourceRef: q.sourceRef,
          }));
        }
      }

      const localEvaluated = localKey
        ? evaluateQuizLocally({
            quiz,
            answerKey: localKey,
            selectedAnswers: answersSnapshot,
            elapsedSeconds: safeElapsed,
          })
        : null;

      const finishWithResult = (resultData: QuizAttemptResult, recordOffline = false) => {
        if (authEpochRef.current !== submitEpoch) return;
        if (syncTimerRef.current) {
          clearTimeout(syncTimerRef.current);
          syncTimerRef.current = null;
        }
        hasPushedQuizHistoryRef.current = false;
        setShowExitConfirmModal(false);
        exitedQuizIdsRef.current.add(quiz.id);
        clearPersistedQuizSession(quiz.id, uid);
        setQuizDeadlineMs(null);
        setReviewExpanded(false);
        setAttemptResult(resultData);

        if (uid && typeof window !== 'undefined') {
          try {
            const raw = localStorage.getItem(getOfflineProgressKey(uid));
            const existing = raw ? JSON.parse(raw) : [];
            const next = Array.isArray(existing) ? existing.slice(-49) : [];
            next.push({
              quizId: quiz.id,
              quizTitle: quiz.title,
              domain: quiz.domain,
              score: resultData.score,
              totalQuestions: resultData.totalQuestions,
              percentage: resultData.percentage,
              rewardUnlocked:
                resultData.score === resultData.totalQuestions && resultData.totalQuestions > 0,
              completedAt: resultData.completedAt,
              offlineOnly: recordOffline,
            });
            localStorage.setItem(getOfflineProgressKey(uid), JSON.stringify(next));
          } catch {
            // ignore storage errors
          }
        }

        // Update current user's completion progress immediately & re-sync backend stats
        setUserQuizStats((prev) => {
          const base: UserQuizStats = prev || {
            totalAttempts: 0,
            passedAttempts: 0,
            averageScore: 0,
            highestScore: 0,
            chocolateRewards: 0,
            rewardedQuizIds: [],
            completedQuizIds: [],
            passedQuizIds: [],
            completedQuizTitles: [],
          };
          const wonChocolate =
            resultData.score === resultData.totalQuestions && resultData.totalQuestions > 0;
          const prevRewarded = Array.isArray(base.rewardedQuizIds) ? base.rewardedQuizIds : [];
          const nextRewarded = wonChocolate
            ? Array.from(new Set([...prevRewarded, resultData.quizId || quiz.id]))
            : prevRewarded;
          return {
            ...base,
            totalAttempts: base.totalAttempts + 1,
            passedAttempts: base.passedAttempts + (resultData.passed ? 1 : 0),
            rewardedQuizIds: nextRewarded,
            chocolateRewards: Math.max(base.chocolateRewards, nextRewarded.length),
            completedQuizIds: Array.from(new Set([...base.completedQuizIds, quiz.id, resultData.quizId])),
            passedQuizIds: resultData.passed
              ? Array.from(new Set([...base.passedQuizIds, quiz.id, resultData.quizId]))
              : base.passedQuizIds,
            completedQuizTitles: Array.from(new Set([...base.completedQuizTitles, quiz.title])),
          };
        });
        void loadUserStats();

        if (typeof navigator === 'undefined' || navigator.onLine !== false) {
          trackActivity({
            eventType: 'quiz_completed',
            feature: 'quiz',
            entityId: quiz.id,
            entityTitle: quiz.title,
            durationSeconds: safeElapsed,
            metadata: {
              domain: quiz.domain,
              difficulty: quiz.difficulty,
              score: resultData.score,
              percentage: resultData.percentage,
              passed: resultData.passed,
              autoSubmitted: isAuto,
            },
          });
        }
      };

      // Mode A / Mode B complete offline support: evaluate locally with zero network errors
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        if (localEvaluated) {
          finishWithResult(localEvaluated, true);
        } else {
          setErrorMsg(
            'Unable to evaluate this quiz offline because no local answer key was saved for this session.'
          );
        }
        setIsSubmitting(false);
        return;
      }

      try {
        const res = await apiClient<QuizAttemptResult>('/quizzes/attempt', {
          method: 'POST',
          body: JSON.stringify({
            quizId: quiz.id,
            answers: answersPayload,
            timeSpentSeconds: safeElapsed,
            submissionStatus: isAuto ? 'timed_out' : 'submitted',
            startTimeMs: quizStartTimeMsRef.current,
            remainingSeconds: remainingAtSubmit,
            clientSubmissionId,
          }),
        });

        if (authEpochRef.current !== submitEpoch) return;

        if (res.success && res.data) {
          finishWithResult(res.data, false);
        } else if (res.error?.code === 'NETWORK_ERROR' && localEvaluated) {
          finishWithResult(localEvaluated, true);
        } else {
          // Never loop on 4xx validation or timeout errors; allow manual retry only when not timed out
          if (!isAuto && res.error?.code !== 'VALIDATION_ERROR') {
            hasSubmittedRef.current = false;
          }
          setErrorMsg(formatApiErrorMessage(res.error));
        }
      } catch {
        if (authEpochRef.current !== submitEpoch) return;
        if (localEvaluated) {
          finishWithResult(localEvaluated, true);
        } else {
          if (!isAuto) hasSubmittedRef.current = false;
          setErrorMsg('Network error submitting quiz attempt');
        }
      } finally {
        if (authEpochRef.current === submitEpoch) {
          setIsSubmitting(false);
        }
      }
    },
    [clearPersistedQuizSession, loadUserStats]
  );

  // Safe Exit & Abandon Incomplete Assessment Handler (Never marks abandoned quiz as completed)
  const requestExitAssessment = useCallback(() => {
    setShowExitConfirmModal(true);
  }, []);

  const confirmExitAssessment = useCallback(async () => {
    const currentQuiz = activeQuizRef.current;
    const uid = activeUserIdRef.current;

    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }

    suppressRestoreRef.current = true;
    if (currentQuiz?.id) {
      exitedQuizIdsRef.current.add(currentQuiz.id);
      clearPersistedQuizSession(currentQuiz.id, uid);
    }

    hasSubmittedRef.current = false;
    activeAnswerKeyRef.current = null;
    hasPushedQuizHistoryRef.current = false;
    setShowExitConfirmModal(false);
    setQuizDeadlineMs(null);
    setSelectedAnswers({});
    setCurrentQuestionIdx(0);
    setAutoSubmitted(false);
    setIsSubmitting(false);
    setAttemptResult(null);
    setActiveQuiz(null);
    setErrorMsg('');

    if (currentQuiz?.id && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
      await apiClient(`/quizzes/sessions/${encodeURIComponent(currentQuiz.id)}`, {
        method: 'DELETE',
      }).catch(() => {});
    }
  }, [clearPersistedQuizSession]);

  // Browser Back Navigation Guard while a Quiz is Active (prevents accidental loss or loops)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!activeQuiz || attemptResult) {
      hasPushedQuizHistoryRef.current = false;
      return;
    }

    if (!hasPushedQuizHistoryRef.current) {
      window.history.pushState({ aiGurukulQuizGuard: activeQuiz.id }, '');
      hasPushedQuizHistoryRef.current = true;
    }

    const handlePopState = () => {
      if (activeQuizRef.current && !attemptResultRef.current) {
        window.history.pushState({ aiGurukulQuizGuard: activeQuizRef.current.id }, '');
        setShowExitConfirmModal(true);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [activeQuiz, attemptResult]);

  const handleSubmitQuiz = useCallback(async () => {
    if (!activeQuiz || !quizDeadlineMs) return;
    const rem = Math.max(0, Math.ceil((quizDeadlineMs - Date.now()) / 1000));
    const elapsed = Math.min(QUIZ_TIME_LIMIT_SECONDS, Math.max(0, QUIZ_TIME_LIMIT_SECONDS - rem));
    await submitQuizAttempt(activeQuiz, selectedAnswers, elapsed, false);
  }, [activeQuiz, quizDeadlineMs, selectedAnswers, submitQuizAttempt]);

  // Countdown Timer Effect (1 independent interval synced via deadlineMs — never resets on Previous/Next/answer)
  const activeQuizIdForTimer = activeQuiz?.id || null;
  const hasAttemptResult = Boolean(attemptResult);
  useEffect(() => {
    if (!activeQuizIdForTimer || hasAttemptResult || !quizDeadlineMs) {
      return;
    }

    const tick = () => {
      const rem = Math.max(0, Math.ceil((quizDeadlineMs - Date.now()) / 1000));
      setRemainingSeconds(rem);
      const q = activeQuizRef.current;
      if (rem <= 0 && q && !hasSubmittedRef.current) {
        void submitQuizAttempt(q, selectedAnswersRef.current, QUIZ_TIME_LIMIT_SECONDS, true);
      }
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [activeQuizIdForTimer, hasAttemptResult, quizDeadlineMs, submitQuizAttempt]);

  // Restore active quiz session strictly for the current authenticated user (localStorage first, then backend DB session)
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      !activeUserId ||
      activeQuiz ||
      attemptResult ||
      suppressRestoreRef.current
    ) {
      return;
    }

    const uid = activeUserId;
    const epoch = authEpochRef.current;

    const restoreState = (params: {
      quiz: ActiveQuiz;
      deadlineMs: number;
      startTimeMs: number;
      selected: Record<number, number>;
      qIdx: number;
      answerKey?: QuizAnswerKeyDTO[] | null;
    }) => {
      if (authEpochRef.current !== epoch || activeUserIdRef.current !== uid) return;
      const clampedDeadline = Math.min(
        params.deadlineMs,
        Date.now() + QUIZ_TIME_LIMIT_SECONDS * 1000
      );
      const rem = Math.max(0, Math.ceil((clampedDeadline - Date.now()) / 1000));
      hasSubmittedRef.current = false;
      submissionIdRef.current = `${uid}-${params.quiz.id}-${params.startTimeMs}`;
      quizStartTimeMsRef.current = params.startTimeMs;
      activeAnswerKeyRef.current = params.answerKey || null;
      setReviewExpanded(false);
      setActiveQuiz(params.quiz);
      setSelectedAnswers(params.selected);
      setCurrentQuestionIdx(
        Math.min(Math.max(0, params.qIdx), Math.max(0, params.quiz.totalQuestions - 1))
      );
      setQuizDeadlineMs(clampedDeadline);
      setRemainingSeconds(rem);
      setAutoSubmitted(false);
      setAttemptResult(null);
    };

    const savedQuizId = localStorage.getItem(getActiveQuizIdKey(uid));
    if (savedQuizId) {
      const rawSession = localStorage.getItem(getQuizSessionKey(uid, savedQuizId));
      if (rawSession) {
        try {
          const parsed = JSON.parse(rawSession) as PersistedQuizSession;
          if (parsed && parsed.userId === uid && parsed.deadlineMs) {
            const prepMatch = findPreparedQuizEntry(savedQuizId, parsed.quizData?.title);
            const fallbackQuiz =
              parsed.quizData ||
              (prepMatch ? toClientQuizAndKey(savedQuizId, prepMatch.quiz).activeQuiz : undefined);
            const fallbackKey =
              parsed.answerKey ||
              (prepMatch ? toClientQuizAndKey(savedQuizId, prepMatch.quiz).answerKey : undefined);

            if (fallbackQuiz) {
              restoreState({
                quiz: fallbackQuiz,
                deadlineMs: parsed.deadlineMs,
                startTimeMs: parsed.startTimeMs || Date.now(),
                selected: parsed.selectedAnswers || {},
                qIdx: parsed.currentQuestionIdx || 0,
                answerKey: fallbackKey,
              });
              return;
            }
          }
        } catch {
          clearPersistedQuizSession(savedQuizId, uid);
        }
      }
    }

    // Also check backend MongoDB session if user logged back in after logout in this/another browser
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;

    void (async () => {
      const sessRes = await apiClient<BackendQuizSessionDTO | null>('/quizzes/sessions/active');
      if (authEpochRef.current !== epoch || activeUserIdRef.current !== uid) return;
      if (!sessRes.success || !sessRes.data) return;

      const session = sessRes.data;
      if (suppressRestoreRef.current || exitedQuizIdsRef.current.has(session.quizId)) return;
      const expiresAtMs = new Date(session.expiresAt).getTime();
      if (!expiresAtMs || expiresAtMs <= Date.now()) return;

      const prepMatch = findPreparedQuizEntry(session.quizId, session.quizTopic);
      let loadedQuiz: ActiveQuiz | undefined = prepMatch
        ? toClientQuizAndKey(session.quizId, prepMatch.quiz).activeQuiz
        : undefined;
      const loadedKey: QuizAnswerKeyDTO[] | undefined = prepMatch
        ? toClientQuizAndKey(session.quizId, prepMatch.quiz).answerKey
        : undefined;

      if (!loadedQuiz) {
        const qRes = await apiClient<ActiveQuiz>(`/quizzes/${session.quizId}`);
        if (authEpochRef.current !== epoch || activeUserIdRef.current !== uid) return;
        if (qRes.success && qRes.data) {
          loadedQuiz = qRes.data;
        }
      }

      if (loadedQuiz) {
        const numericSelected: Record<number, number> = {};
        for (const [k, v] of Object.entries(session.selectedAnswers || {})) {
          numericSelected[Number(k)] = v;
        }
        restoreState({
          quiz: loadedQuiz,
          deadlineMs: expiresAtMs,
          startTimeMs: new Date(session.startTime).getTime() || Date.now(),
          selected: numericSelected,
          qIdx: session.currentQuestionIdx || 0,
          answerKey: loadedKey,
        });
      }
    })();
  }, [activeUserId, activeQuiz, attemptResult, clearPersistedQuizSession]);

  // Start a Quiz (Mode A Prepared offline-first OR Mode B AI quiz)
  const handleStartQuiz = async (quizId: string, forceFresh = false, quizTitleHint?: string) => {
    const epoch = authEpochRef.current;
    const uid = activeUserIdRef.current;
    setErrorMsg('');

    const prepEntry = findPreparedQuizEntry(quizId, quizTitleHint);
    let loadedQuiz: ActiveQuiz | null = null;
    let loadedAnswerKey: QuizAnswerKeyDTO[] | null = null;

    if (prepEntry) {
      const preparedBundle = toClientQuizAndKey(quizId, prepEntry.quiz);
      loadedQuiz = preparedBundle.activeQuiz;
      loadedAnswerKey = preparedBundle.answerKey;
    } else if (typeof navigator === 'undefined' || navigator.onLine !== false) {
      try {
        const res = await apiClient<ActiveQuiz>(`/quizzes/${quizId}`);
        if (authEpochRef.current !== epoch) return;
        if (res.success && res.data) {
          loadedQuiz = res.data;
          loadedAnswerKey = res.data.localAnswerKey || null;
          const postPrep = findPreparedQuizEntry(quizId, res.data.title);
          if (!loadedAnswerKey && postPrep) {
            loadedAnswerKey = toClientQuizAndKey(quizId, postPrep.quiz).answerKey;
          }
        } else {
          setErrorMsg(formatApiErrorMessage(res.error));
          return;
        }
      } catch {
        setErrorMsg('Failed to load quiz');
        return;
      }
    } else {
      setErrorMsg('This custom quiz requires an internet connection to load. Prepared quizzes are available offline.');
      return;
    }

    if (!loadedQuiz || authEpochRef.current !== epoch) return;

    suppressRestoreRef.current = false;
    exitedQuizIdsRef.current.delete(quizId);
    hasSubmittedRef.current = false;
    setShowExitConfirmModal(false);
    setAutoSubmitted(false);
    setAttemptResult(null);
    setReviewExpanded(false);

    let existingSession: PersistedQuizSession | null = null;
    if (!forceFresh && uid && typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(getQuizSessionKey(uid, quizId));
        if (raw) {
          const parsed = JSON.parse(raw) as PersistedQuizSession;
          if (parsed && parsed.userId === uid && parsed.quizId === quizId && parsed.deadlineMs) {
            existingSession = parsed;
          }
        }
      } catch {
        // ignore corrupted entry
      }
    }

    const startTimeMs = existingSession?.startTimeMs || Date.now();
    const deadlineMs = existingSession
      ? Math.min(existingSession.deadlineMs, Date.now() + QUIZ_TIME_LIMIT_SECONDS * 1000)
      : Date.now() + QUIZ_TIME_LIMIT_SECONDS * 1000;
    const initialAnswers = existingSession ? existingSession.selectedAnswers || {} : {};
    const initialQuestionIdx = existingSession
      ? Math.min(
          Math.max(0, existingSession.currentQuestionIdx || 0),
          Math.max(0, loadedQuiz.totalQuestions - 1)
        )
      : 0;
    const initialRemaining = Math.max(0, Math.ceil((deadlineMs - Date.now()) / 1000));

    quizStartTimeMsRef.current = startTimeMs;
    submissionIdRef.current = `${uid || 'user'}-${quizId}-${startTimeMs}`;
    activeAnswerKeyRef.current = loadedAnswerKey || existingSession?.answerKey || null;

    persistQuizSession(
      loadedQuiz,
      deadlineMs,
      initialAnswers,
      initialQuestionIdx,
      startTimeMs,
      activeAnswerKeyRef.current
    );

    if (typeof navigator === 'undefined' || navigator.onLine !== false) {
      void apiClient('/quizzes/sessions', {
        method: 'PUT',
        body: JSON.stringify({
          quizId,
          quizTopic: loadedQuiz.title,
          currentQuestionIdx: initialQuestionIdx,
          selectedAnswers: initialAnswers,
          startTimeMs,
          deadlineMs,
          remainingSeconds: initialRemaining,
        }),
      }).catch(() => {});

      trackActivity({
        eventType: 'quiz_started',
        feature: 'quiz',
        entityId: quizId,
        entityTitle: loadedQuiz.title,
        metadata: { domain: loadedQuiz.domain, difficulty: loadedQuiz.difficulty },
      });
    }

    setActiveQuiz(loadedQuiz);
    setCurrentQuestionIdx(initialQuestionIdx);
    setSelectedAnswers(initialAnswers);
    setQuizDeadlineMs(deadlineMs);
    setRemainingSeconds(initialRemaining);

    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 50);
  };

  // Generate Dynamic AI Quiz grounded in RAG (Mode B — Online generation, then local session evaluation)
  const handleGenerateAIQuiz = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg('');

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setShowGenerateModal(false);
      setErrorMsg(
        'An internet connection is required to generate a new AI quiz. You can still take any existing prepared quiz offline.'
      );
      return;
    }

    const epoch = authEpochRef.current;
    const uid = activeUserIdRef.current;
    setIsGenerating(true);

    try {
      const excludeTexts: string[] = [];
      if (activeQuizRef.current?.questions) {
        for (const q of activeQuizRef.current.questions) {
          if (q.questionText) excludeTexts.push(q.questionText);
        }
      }

      const domainMeta = domainLabels[genDomain];
      const res = await apiClient<ActiveQuiz>('/quizzes/generate', {
        method: 'POST',
        body: JSON.stringify({
          domain: genDomain,
          guru: genGuru || undefined,
          topic: genTopic.trim() || domainMeta?.label || undefined,
          difficulty: genDifficulty,
          questionCount: Number(genCount),
          language: genLanguage,
          excludeQuestionTexts: excludeTexts.length > 0 ? excludeTexts : undefined,
        }),
      });

      if (authEpochRef.current !== epoch) return;

      if (res.success && res.data) {
        if (genLanguage !== quizLang) {
          setLang(genLanguage);
        }
        const nowMs = Date.now();
        const freshDeadline = nowMs + QUIZ_TIME_LIMIT_SECONDS * 1000;
        suppressRestoreRef.current = false;
        exitedQuizIdsRef.current.delete(res.data.id);
        hasSubmittedRef.current = false;
        quizStartTimeMsRef.current = nowMs;
        submissionIdRef.current = `${uid || 'user'}-${res.data.id}-${nowMs}`;
        activeAnswerKeyRef.current = res.data.localAnswerKey || null;

        setShowExitConfirmModal(false);
        setAutoSubmitted(false);
        setReviewExpanded(false);
        setShowGenerateModal(false);
        loadQuizzes();
        persistQuizSession(
          res.data,
          freshDeadline,
          {},
          0,
          nowMs,
          res.data.localAnswerKey || null
        );
        void apiClient('/quizzes/sessions', {
          method: 'PUT',
          body: JSON.stringify({
            quizId: res.data.id,
            quizTopic: res.data.title,
            currentQuestionIdx: 0,
            selectedAnswers: {},
            startTimeMs: nowMs,
            deadlineMs: freshDeadline,
            remainingSeconds: QUIZ_TIME_LIMIT_SECONDS,
          }),
        }).catch(() => {});

        setActiveQuiz(res.data);
        setCurrentQuestionIdx(0);
        setSelectedAnswers({});
        setQuizDeadlineMs(freshDeadline);
        setRemainingSeconds(QUIZ_TIME_LIMIT_SECONDS);
        setAttemptResult(null);
        setTimeout(() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 50);
      } else if (res.error?.code === 'NETWORK_ERROR') {
        setShowGenerateModal(false);
        setErrorMsg(
          'An internet connection is required to generate a new AI quiz. You can still take any existing prepared quiz offline.'
        );
      } else {
        setErrorMsg(formatApiErrorMessage(res.error));
      }
    } catch {
      if (authEpochRef.current !== epoch) return;
      setShowGenerateModal(false);
      setErrorMsg(
        'An internet connection is required to generate a new AI quiz. You can still take any existing prepared quiz offline.'
      );
    } finally {
      if (authEpochRef.current === epoch) {
        setIsGenerating(false);
      }
    }
  };

  // Retry with New Dynamic Questions from RAG (Mode B — Online generation)
  const handleRetryWithNewQuestions = async () => {
    if (!attemptResult) return;
    setErrorMsg('');

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setErrorMsg(
        'An internet connection is required to generate a new AI quiz. Use Retake Same Quiz or choose any prepared quiz offline.'
      );
      return;
    }

    const epoch = authEpochRef.current;
    const uid = activeUserIdRef.current;
    setIsGenerating(true);

    try {
      const excludeTexts = (attemptResult.answers || [])
        .map((a) => a.questionText)
        .filter(Boolean);
      const safeDiff: 'beginner' | 'intermediate' =
        attemptResult.difficulty === 'beginner' ? 'beginner' : 'intermediate';

      const res = await apiClient<ActiveQuiz>('/quizzes/generate', {
        method: 'POST',
        body: JSON.stringify({
          domain: attemptResult.domain || 'gita',
          difficulty: safeDiff,
          questionCount: attemptResult.totalQuestions || 5,
          language: quizLang,
          excludeQuestionTexts: excludeTexts.length > 0 ? excludeTexts : undefined,
        }),
      });

      if (authEpochRef.current !== epoch) return;

      if (res.success && res.data) {
        const nowMs = Date.now();
        const freshDeadline = nowMs + QUIZ_TIME_LIMIT_SECONDS * 1000;
        suppressRestoreRef.current = false;
        exitedQuizIdsRef.current.delete(res.data.id);
        hasSubmittedRef.current = false;
        quizStartTimeMsRef.current = nowMs;
        submissionIdRef.current = `${uid || 'user'}-${res.data.id}-${nowMs}`;
        activeAnswerKeyRef.current = res.data.localAnswerKey || null;

        setShowExitConfirmModal(false);
        setAutoSubmitted(false);
        setReviewExpanded(false);
        persistQuizSession(
          res.data,
          freshDeadline,
          {},
          0,
          nowMs,
          res.data.localAnswerKey || null
        );
        setActiveQuiz(res.data);
        trackActivity({
          eventType: 'quiz_started',
          feature: 'quiz',
          entityId: res.data.id,
          entityTitle: res.data.title,
          metadata: { domain: res.data.domain, difficulty: res.data.difficulty },
        });
        setCurrentQuestionIdx(0);
        setSelectedAnswers({});
        setQuizDeadlineMs(freshDeadline);
        setRemainingSeconds(QUIZ_TIME_LIMIT_SECONDS);
        setAttemptResult(null);
        setTimeout(() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 50);
      } else if (res.error?.code === 'NETWORK_ERROR') {
        setErrorMsg(
          'An internet connection is required to generate a new AI quiz. Use Retake Same Quiz or choose any prepared quiz offline.'
        );
      } else {
        setErrorMsg(formatApiErrorMessage(res.error));
      }
    } catch {
      if (authEpochRef.current !== epoch) return;
      setErrorMsg(
        'An internet connection is required to generate a new AI quiz. Use Retake Same Quiz or choose any prepared quiz offline.'
      );
    } finally {
      if (authEpochRef.current === epoch) {
        setIsGenerating(false);
      }
    }
  };

  // Format Timer in strict MM:SS format (e.g. 02:00)
  const formatTime = (secs: number) => {
    const safeSecs = Math.max(0, Math.floor(secs));
    const mins = Math.floor(safeSecs / 60);
    const rem = safeSecs % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${rem < 10 ? '0' : ''}${rem}`;
  };

  return (
    <div
      className={`quiz-page-wrapper ${activeQuiz && !attemptResult ? 'active-mode' : ''}`}
      suppressHydrationWarning
    >
      <div className="temple-container" style={{ width: '100%', maxWidth: '1200px', boxSizing: 'border-box' }}>
        {/* Centered Symmetrical Hero Header - Only when NOT in active quiz mode */}
        {!activeQuiz && !attemptResult && (
          <section className="quiz-centered-hero">
            <div className="quiz-banner-badge">
              <span
                style={{
                  fontSize: '0.76rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.12em',
                  color: 'var(--gold-sacred)',
                  fontWeight: 600,
                }}
              >
                {t.badgeTitle}
              </span>
            </div>
            <h1 className="quiz-banner-title gold-gradient-text">
              {t.pageTitle}
            </h1>
            <p className="quiz-banner-desc">
              {t.pageDesc}
            </p>
          </section>
        )}

        {errorMsg && (
          <div
            style={{
              background: errorMsg.toLowerCase().includes('knowledge base') || errorMsg.toLowerCase().includes('passages')
                ? 'rgba(196, 107, 58, 0.15)'
                : 'rgba(229, 62, 62, 0.15)',
              border: `1px solid ${
                errorMsg.toLowerCase().includes('knowledge base') || errorMsg.toLowerCase().includes('passages')
                  ? 'rgba(196, 107, 58, 0.45)'
                  : 'rgba(229, 62, 62, 0.4)'
              }`,
              color: errorMsg.toLowerCase().includes('knowledge base') || errorMsg.toLowerCase().includes('passages')
                ? '#fbd38d'
                : '#991B1B',
              padding: '1.25rem 1.5rem',
              borderRadius: '10px',
              marginBottom: '2rem',
              maxWidth: '850px',
              margin: '0 auto 2rem',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '1rem',
              boxShadow: '0 6px 24px rgba(92, 67, 28, 0.1)',
            }}
          >
            <div style={{ flex: 1, fontSize: '0.92rem', lineHeight: 1.5 }}>
              <div style={{ fontWeight: 700, marginBottom: '0.25rem', color: 'var(--text-vellum)' }}>
                {errorMsg.toLowerCase().includes('knowledge base') || errorMsg.toLowerCase().includes('passages')
                  ? 'RAG Knowledge Grounding Advisory'
                  : 'Assessment System Advisory'}
              </div>
              <p style={{ margin: 0 }}>{errorMsg}</p>
            </div>
            <button
              onClick={() => setErrorMsg('')}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-dust)',
                cursor: 'pointer',
                fontSize: '1.2rem',
                padding: '0 0.5rem',
              }}
              title="Dismiss"
            >
              ✕
            </button>
          </div>
        )}

        {/* =========================================================================
            STATE 1: RESULTS VIEW
        ========================================================================== */}
        {attemptResult && (() => {
          const isAttemptDynamic =
            attemptResult.domain === 'custom' || /^Dynamic Quiz:/i.test(attemptResult.quizTitle);
          const localizedAttemptMeta = localizeQuizSummaryText(
            attemptResult.quizTitle,
            undefined,
            quizLang,
            isAttemptDynamic
          );
          return (
          <div
            className="temple-card quiz-results-card"
            style={{
              borderColor: attemptResult.passed
                ? 'rgba(72, 187, 120, 0.4)'
                : 'rgba(198, 164, 92, 0.3)',
            }}
          >
            {/* Header Result */}
            <div className="quiz-results-header">
              <h2
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 'clamp(1.2rem, 3.8vw, 1.85rem)',
                  color: attemptResult.passed ? '#047857' : 'var(--text-vellum)',
                  marginBottom: '0.35rem',
                  lineHeight: 1.25,
                  wordBreak: 'break-word',
                }}
              >
                {attemptResult.passed
                  ? attemptResult.percentage >= 90
                    ? t.resultSupreme
                    : t.resultAcharya
                  : t.resultSadhaka}
              </h2>
              <p style={{ color: 'var(--text-dust)', fontSize: 'clamp(0.8rem, 1.9vw, 0.92rem)', wordBreak: 'break-word', margin: 0 }}>
                {t.completedIn(localizedAttemptMeta.title, formatTime(attemptResult.timeSpentSeconds || 0))}
              </p>
            </div>

            {/* Score Ring & Stats Summary */}
            <div className="quiz-results-stats-grid">
              <div className="quiz-stat-card">
                <div className="quiz-stat-label">
                  {t.scorePct}
                </div>
                <div
                  className="quiz-stat-value"
                  style={{
                    color: attemptResult.passed ? '#48bb78' : '#e53e3e',
                  }}
                >
                  {attemptResult.percentage}%
                </div>
              </div>

              <div className="quiz-stat-card">
                <div className="quiz-stat-label">
                  {t.correctResp}
                </div>
                <div className="quiz-stat-value" style={{ color: 'var(--gold-sacred)' }}>
                  {attemptResult.score} / {attemptResult.totalQuestions}
                </div>
              </div>

              <div className="quiz-stat-card quiz-stat-card-status">
                <div className="quiz-stat-label">
                  {t.resultStatus}
                </div>
                <div
                  className="quiz-stat-value quiz-stat-status-text"
                  style={{
                    color: attemptResult.passed ? '#48bb78' : '#e53e3e',
                  }}
                >
                  {attemptResult.passed ? t.passedStatus : t.reviewNeededStatus}
                </div>
              </div>
            </div>

            {/* Perfect 5/5 Chocolate Reward vs Retry Message */}
            {attemptResult.score === attemptResult.totalQuestions &&
            attemptResult.totalQuestions > 0 ? (
              <div
                role="status"
                style={{
                  background: 'rgba(198, 164, 92, 0.14)',
                  border: '1px solid rgba(198, 164, 92, 0.5)',
                  color: 'var(--gold-radiance)',
                  padding: '0.95rem 1.25rem',
                  borderRadius: '10px',
                  marginBottom: '1.5rem',
                  textAlign: 'center',
                  fontWeight: 600,
                  fontSize: '0.96rem',
                }}
              >
                {t.chocolateUnlocked(attemptResult.score, attemptResult.totalQuestions)}
              </div>
            ) : (
              <div
                role="status"
                style={{
                  background: 'rgba(196, 107, 58, 0.12)',
                  border: '1px solid rgba(196, 107, 58, 0.35)',
                  color: 'var(--text-vellum)',
                  padding: '0.9rem 1.2rem',
                  borderRadius: '10px',
                  marginBottom: '1.5rem',
                  textAlign: 'center',
                  fontSize: '0.92rem',
                }}
              >
                {autoSubmitted ? t.timeExpiredPrefix : ''}
                {t.tryAgainReward(attemptResult.totalQuestions)}
              </div>
            )}

            {/* Collapsible Review Questions & Answers Dropdown (Collapsed by Default) */}
            <div style={{ marginBottom: '1.5rem' }}>
              <button
                type="button"
                aria-expanded={reviewExpanded}
                onClick={() => setReviewExpanded((prev) => !prev)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  background: 'rgba(198, 164, 92, 0.08)',
                  border: '1px solid rgba(198, 164, 92, 0.3)',
                  borderRadius: '10px',
                  padding: '0.9rem 1.15rem',
                  color: 'var(--gold-sacred)',
                  fontFamily: 'var(--font-serif)',
                  fontSize: 'clamp(0.95rem, 2.3vw, 1.1rem)',
                  fontWeight: 700,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span>{t.reviewDropdownTitle}</span>
                <span style={{ fontSize: '0.9rem', flexShrink: 0 }}>
                  {reviewExpanded ? '▲' : '▼'}
                </span>
              </button>

              {reviewExpanded && (
                <div style={{ marginTop: '1.15rem' }}>
                  {attemptResult.weakAreas.length > 0 && (
                    <div
                      className="quiz-weak-areas-card"
                      style={{
                        background: 'rgba(196, 107, 58, 0.1)',
                        border: '1px solid rgba(196, 107, 58, 0.3)',
                        padding: 'clamp(0.85rem, 2vw, 1.25rem)',
                        borderRadius: '8px',
                        marginBottom: '1.15rem',
                      }}
                    >
                      <div
                        style={{
                          fontSize: 'clamp(0.82rem, 1.9vw, 0.9rem)',
                          fontWeight: 600,
                          color: 'var(--accent-chanakya)',
                          marginBottom: '0.5rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          flexWrap: 'wrap',
                        }}
                      >
                        {t.weakAreasHeading}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                        {attemptResult.weakAreas.map((w, idx) => (
                          <span
                            key={idx}
                            style={{
                              background: 'var(--surface-inset)',
                              border: '1px solid var(--border-subtle)',
                              color: 'var(--text-vellum)',
                              fontSize: 'clamp(0.76rem, 1.8vw, 0.85rem)',
                              padding: '0.25rem 0.65rem',
                              borderRadius: '20px',
                            }}
                          >
                            {w}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(0.85rem, 2vw, 1.25rem)' }}>
                    {attemptResult.answers.map((rawAns, idx) => {
                      const a = localizeQuestionForView(rawAns, quizLang);
                      const hasChosen = a.selectedIndex >= 0 && a.selectedIndex < a.options.length;
                      const selectedText = hasChosen
                        ? `${['A', 'B', 'C', 'D'][a.selectedIndex] || `${a.selectedIndex + 1}`}. ${a.options[a.selectedIndex]}`
                        : t.notAnswered;
                      const correctText =
                        a.correctIndex >= 0 && a.correctIndex < a.options.length
                          ? `${['A', 'B', 'C', 'D'][a.correctIndex] || `${a.correctIndex + 1}`}. ${a.options[a.correctIndex]}`
                          : '';

                      return (
                        <div
                          key={idx}
                          className="quiz-review-item"
                          style={{
                            border: `1px solid ${a.isCorrect ? 'rgba(72, 187, 120, 0.3)' : 'rgba(229, 62, 62, 0.3)'}`,
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              marginBottom: '0.75rem',
                              flexWrap: 'wrap',
                              gap: '0.4rem',
                            }}
                          >
                            <span
                              style={{
                                fontSize: '0.85rem',
                                fontWeight: 700,
                                color: a.isCorrect ? '#047857' : '#B91C1C',
                              }}
                            >
                              {a.isCorrect ? t.correctLabel : t.incorrectLabel} • {t.questionLabel} {idx + 1}
                            </span>
                            {a.sourceRef && (
                              <span
                                style={{
                                  fontSize: '0.8rem',
                                  background: 'rgba(198, 164, 92, 0.1)',
                                  color: 'var(--gold-sacred)',
                                  padding: '0.2rem 0.6rem',
                                  borderRadius: '12px',
                                }}
                              >
                                {a.sourceRef}
                              </span>
                            )}
                          </div>

                          <p style={{ fontWeight: 600, fontSize: 'clamp(0.92rem, 2vw, 1rem)', marginBottom: '0.75rem', lineHeight: 1.45, wordBreak: 'break-word' }}>
                            {a.questionText}
                          </p>

                          <div
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '0.35rem',
                              marginBottom: '0.85rem',
                              padding: '0.6rem 0.85rem',
                              borderRadius: '8px',
                              background: 'var(--surface-inset)',
                              border: '1px solid var(--border-soft)',
                              fontSize: '0.85rem',
                            }}
                          >
                            <div>
                              <strong style={{ color: a.isCorrect ? 'var(--accent-green-text)' : 'var(--accent-red-title)' }}>
                                {t.yourAnswerLabel}{' '}
                              </strong>
                              <span style={{ color: hasChosen ? 'var(--text-vellum)' : 'var(--accent-red-title)' }}>
                                {selectedText}
                              </span>
                            </div>
                            <div>
                              <strong style={{ color: 'var(--accent-green-text)' }}>{t.correctAnswerLabel} </strong>
                              <span style={{ color: 'var(--accent-green-text)' }}>{correctText}</span>
                            </div>
                          </div>

                          <div
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '0.5rem',
                              marginBottom: '1rem',
                            }}
                          >
                            {a.options.map((opt, oIdx) => {
                              const isChosen = a.selectedIndex === oIdx;
                              const isAnswer = a.correctIndex === oIdx;
                              let bg = 'var(--surface-glass-soft)';
                              let border = 'var(--border-soft)';
                              let color = 'var(--text-vellum)';

                              if (isAnswer) {
                                bg = 'rgba(16, 185, 129, 0.14)';
                                border = '#059669';
                                color = 'var(--accent-green-text)';
                              } else if (isChosen && !isAnswer) {
                                bg = 'rgba(220, 38, 38, 0.12)';
                                border = '#DC2626';
                                color = 'var(--accent-red-title)';
                              }

                              return (
                                <div
                                  key={oIdx}
                                  className="quiz-review-option-row"
                                  style={{
                                    background: bg,
                                    border: `1px solid ${border}`,
                                    color: color,
                                  }}
                                >
                                  <span style={{ wordBreak: 'break-word', flex: 1, minWidth: 0 }}>
                                    <strong style={{ marginRight: '0.4rem' }}>
                                      {['A', 'B', 'C', 'D'][oIdx] || `${oIdx + 1}`}.
                                    </strong>
                                    {opt}
                                  </span>
                                  {isAnswer && (
                                    <span style={{ fontSize: '0.72rem', fontWeight: 700, whiteSpace: 'nowrap', flexShrink: 0 }}>
                                      {t.correctBadge}
                                    </span>
                                  )}
                                  {isChosen && !isAnswer && (
                                    <span style={{ fontSize: '0.72rem', fontWeight: 700, whiteSpace: 'nowrap', flexShrink: 0 }}>
                                      {t.yourChoiceBadge}
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          <div
                            style={{
                              background: 'rgba(33, 29, 18, 0.7)',
                              borderLeft: '3px solid var(--gold-sacred)',
                              padding: '0.75rem 1rem',
                              fontSize: 'clamp(0.82rem, 1.8vw, 0.88rem)',
                              color: 'var(--text-vellum)',
                              lineHeight: 1.5,
                              wordBreak: 'break-word',
                            }}
                          >
                            <span style={{ color: 'var(--gold-sacred)', fontWeight: 600 }}>
                              {t.commentaryLabel}{' '}
                            </span>
                            {a.explanation}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Result Action Buttons */}
            <div className="quiz-results-actions">
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => {
                  setAttemptResult(null);
                  setActiveQuiz(null);
                  loadQuizzes();
                }}
                className="quiz-result-btn"
                aria-label="Go back"
                title="Go back"
                style={{
                  background: 'transparent',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-vellum)',
                  padding: '0.6rem 1.25rem',
                  borderRadius: '24px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '1.1rem',
                  lineHeight: 1,
                }}
              >
                {t.backCatalogBtn}
              </button>
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => {
                  if (activeQuiz) handleStartQuiz(activeQuiz.id, true, activeQuiz.title);
                }}
                className="quiz-result-btn"
                title="Same questions"
                style={{
                  background: 'rgba(198, 164, 92, 0.15)',
                  border: '1px solid var(--gold-sacred)',
                  color: 'var(--gold-radiance)',
                  padding: '0.75rem 1.75rem',
                  borderRadius: '24px',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                {t.retakeSameBtn}
              </button>
              <button
                type="button"
                suppressHydrationWarning
                onClick={handleRetryWithNewQuestions}
                disabled={isGenerating}
                className="gold-button quiz-result-btn"
                title="New questions"
                style={{ padding: '0.75rem 1.75rem', borderRadius: '24px' }}
              >
                {isGenerating ? t.synthesizing : t.retryNewBtn}
              </button>
            </div>
          </div>
          );
        })()}

        {/* =========================================================================
            STATE 2: ACTIVE QUIZ IN PROGRESS (Compact & Fit on Screen)
        ========================================================================== */}
        {activeQuiz && !attemptResult && (() => {
          const isActiveDynamic = Boolean(activeQuiz.isDynamic || activeQuiz.domain === 'custom');
          const activeMetaLoc = localizeQuizSummaryText(
            activeQuiz.title,
            activeQuiz.description,
            quizLang,
            isActiveDynamic
          );
          const rawQ = activeQuiz.questions[currentQuestionIdx];
          const activeQ = rawQ ? localizeQuestionForView(rawQ, quizLang) : null;
          return (
          <div
            ref={quizRunnerRef}
            className="temple-card quiz-active-card"
          >
            {/* Active Quiz Header - Decluttered: single title + Clock icon pill */}
            <div className="quiz-active-header">
              <div className="quiz-active-title-group">
                <h2 className="quiz-active-title">
                  {activeMetaLoc.title}
                </h2>
              </div>
              <div
                className="quiz-timer-pill"
                role="timer"
                aria-live="off"
                style={{
                  borderColor:
                    remainingSeconds <= 35 && remainingSeconds > 0
                      ? 'rgba(245, 158, 11, 0.75)'
                      : undefined,
                  color:
                    remainingSeconds <= 35 && remainingSeconds > 0
                      ? '#B45309'
                      : undefined,
                  background:
                    remainingSeconds <= 35 && remainingSeconds > 0
                      ? 'rgba(245, 158, 11, 0.14)'
                      : undefined,
                }}
              >
                <Clock size={14} strokeWidth={1.5} aria-hidden="true" />
                <span>{formatTime(remainingSeconds)}</span>
              </div>
            </div>

            {remainingSeconds > 0 && remainingSeconds <= 35 && (
              <div
                role="status"
                style={{
                  marginBottom: '0.75rem',
                  padding: '0.5rem 0.85rem',
                  borderRadius: '8px',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  textAlign: 'center',
                  background: 'rgba(245, 158, 11, 0.14)',
                  border: '1px solid rgba(245, 158, 11, 0.45)',
                  color: '#B45309',
                }}
              >
                {t.timerWarning(formatTime(remainingSeconds))}
              </div>
            )}

            {/* Slim 4px Progress Bar */}
            <div style={{ marginBottom: '1rem' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 'clamp(0.74rem, 1.8vw, 0.8rem)',
                  color: 'var(--text-dust)',
                  fontFamily: 'var(--font-humanist-sans)',
                  fontWeight: 600,
                  marginBottom: '0.4rem',
                  gap: '0.5rem',
                  flexWrap: 'wrap',
                }}
              >
                <span>
                  {t.questionOf(currentQuestionIdx + 1, activeQuiz.totalQuestions)}
                </span>
                <span>
                  {t.percentComplete(Math.round(((currentQuestionIdx + 1) / activeQuiz.totalQuestions) * 100))}
                </span>
              </div>
              <div
                style={{
                  height: '4px',
                  background: 'rgba(168, 126, 56, 0.18)',
                  borderRadius: '9999px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${((currentQuestionIdx + 1) / activeQuiz.totalQuestions) * 100}%`,
                    background: 'linear-gradient(90deg, #9C7232 0%, #4D7352 100%)',
                    borderRadius: '9999px',
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
            </div>

            {/* Current Question & Options (3-Tier Typography Hierarchy) */}
            {activeQ && (
              <div>
                {activeQ.sourceRef && (
                  <span className="quiz-source-pill">
                    {activeQ.sourceRef}
                  </span>
                )}
                <h3 className="quiz-question-heading">
                  {activeQ.questionText}
                </h3>

                {/* Option Choices */}
                <div className="quiz-options-grid">
                  {activeQ.options.map((opt, oIdx) => {
                    const isSelected = selectedAnswers[currentQuestionIdx] === oIdx;
                    const isLocked = remainingSeconds <= 0 || isSubmitting;
                    const letter = ['A', 'B', 'C', 'D'][oIdx] || String(oIdx + 1);
                    return (
                      <div
                        key={oIdx}
                        onClick={() => {
                          if (isLocked) return;
                          setSelectedAnswers({
                            ...selectedAnswers,
                            [currentQuestionIdx]: oIdx,
                          });
                        }}
                        aria-disabled={isLocked}
                        className={`quiz-option-item ${isSelected ? 'selected' : ''}`}
                        style={{
                          cursor: isLocked ? 'not-allowed' : 'pointer',
                          opacity: isLocked && !isSelected ? 0.65 : 1,
                        }}
                      >
                        <span className="quiz-option-badge" aria-hidden="true">
                          {letter}
                        </span>
                        <span className="quiz-option-text">
                          {opt}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Footer Navigation */}
                <div className="quiz-nav-bar">
                  <button
                    type="button"
                    suppressHydrationWarning
                    disabled={currentQuestionIdx <= 0}
                    onClick={() => setCurrentQuestionIdx((i) => Math.max(0, i - 1))}
                    className="quiz-nav-btn quiz-nav-prev"
                    style={{
                      cursor: currentQuestionIdx <= 0 ? 'not-allowed' : 'pointer',
                      opacity: currentQuestionIdx <= 0 ? 0.5 : 1,
                    }}
                  >
                    {t.previous}
                  </button>

                  <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={requestExitAssessment}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--text-dust)',
                        cursor: 'pointer',
                        padding: '0.45rem 0.65rem',
                        fontSize: '0.84rem',
                        fontWeight: 500,
                      }}
                    >
                      {t.exit}
                    </button>

                    {currentQuestionIdx < activeQuiz.totalQuestions - 1 ? (
                      <button
                        type="button"
                        suppressHydrationWarning
                        onClick={() =>
                          setCurrentQuestionIdx((i) =>
                            Math.min(activeQuiz.totalQuestions - 1, i + 1)
                          )
                        }
                        className="quiz-nav-btn quiz-nav-next"
                        style={{ cursor: 'pointer' }}
                      >
                        {t.next}
                      </button>
                    ) : (
                      <button
                        type="button"
                        suppressHydrationWarning
                        onClick={handleSubmitQuiz}
                        disabled={isSubmitting}
                        className="quiz-nav-btn quiz-nav-next"
                        style={{
                          cursor: isSubmitting ? 'wait' : 'pointer',
                          opacity: isSubmitting ? 0.7 : 1,
                        }}
                      >
                        {isSubmitting ? t.submitting : t.submit}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
          );
        })()}

        {/* =========================================================================
            STATE 3: CATALOG BROWSER & FILTERING
        ========================================================================== */}
        {!activeQuiz && !attemptResult && (
          <div>
            {/* Single Unified Toolbar Layout */}
            <div className="quiz-unified-toolbar">
              <div className="quiz-search-wrap">
                <Search size={15} strokeWidth={1.75} className="quiz-search-inline-icon" aria-hidden="true" />
                <input
                  type="text"
                  placeholder={t.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label={t.searchPlaceholder}
                  className="quiz-search-input"
                  suppressHydrationWarning
                />
              </div>

              <div className="quiz-toolbar-middle">
                <div className="quiz-select-wrap quiz-select-wrap-category">
                  <select
                    id="quiz-category-select"
                    value={selectedDomain}
                    onChange={(e) => setSelectedDomain(e.target.value)}
                    aria-label={t.categoryFilterLabel}
                    className="quiz-control-select quiz-control-select-category"
                    suppressHydrationWarning
                  >
                    {QUIZ_CATEGORY_SELECT_KEYS.map((domainKey) => (
                      <option
                        key={domainKey}
                        value={domainKey}
                        style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}
                      >
                        {domainLabels[domainKey]?.label || domainKey}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} strokeWidth={1.65} className="quiz-select-chevron" aria-hidden="true" />
                </div>

                <div className="quiz-select-wrap quiz-select-wrap-difficulty">
                  <select
                    id="quiz-difficulty-select"
                    value={selectedDifficulty}
                    onChange={(e) => setSelectedDifficulty(e.target.value)}
                    aria-label={t.difficultyLabel}
                    className="quiz-control-select quiz-difficulty-select"
                    suppressHydrationWarning
                  >
                    {['all', 'beginner', 'intermediate', 'advanced'].map((diff) => (
                      <option key={diff} value={diff} style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}>
                        {difficultyLabels[diff] || diff}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} strokeWidth={1.65} className="quiz-select-chevron" aria-hidden="true" />
                </div>
              </div>

              <div className="quiz-toolbar-right">
                <div
                  className="quiz-rewards-badge"
                  title={t.rewardsTitle}
                  aria-label={`${t.chocolateRewards} ${userQuizStats?.chocolateRewards || 0}`}
                >
                  <Award size={15} strokeWidth={1.5} aria-hidden="true" />
                  <strong>{userQuizStats?.chocolateRewards || 0}</strong>
                </div>

                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => {
                    setGenLanguage(quizLang);
                    setShowGenerateModal(true);
                  }}
                  className="quiz-create-cta"
                >
                  <Plus size={15} strokeWidth={2.2} aria-hidden="true" />
                  <span>{t.createQuiz}</span>
                </button>
              </div>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-dust)' }}>
                {t.loadingQuizzes}
              </div>
            ) : visibleQuizzes.length === 0 ? (
              selectedDomain === 'custom' ? (
                <div className="quiz-catalog-grid">
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => {
                      setGenLanguage(quizLang);
                      setShowGenerateModal(true);
                    }}
                    className="quiz-create-dashed-card"
                  >
                    <Plus size={26} strokeWidth={1.75} aria-hidden="true" />
                    <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.12rem', fontWeight: 700 }}>
                      {t.createCustomQuizCard}
                    </span>
                    <span style={{ fontFamily: 'var(--font-mulish-sans)', fontSize: '0.84rem', color: 'var(--text-dust)', maxWidth: '280px' }}>
                      {t.createCustomQuizHint}
                    </span>
                  </button>
                </div>
              ) : (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '3rem 1.5rem',
                    background: 'var(--surface-stone)',
                    borderRadius: '12px',
                    border: '1px dashed rgba(198, 164, 92, 0.28)',
                  }}
                >
                  <h3
                    style={{
                      fontFamily: 'var(--font-heading)',
                      fontSize: '1.35rem',
                      marginBottom: '0.5rem',
                      color: 'var(--text-vellum)',
                    }}
                  >
                    {t.noFilterTitle}
                  </h3>
                  <p
                    style={{ color: 'var(--text-dust)', fontSize: '0.92rem', marginBottom: '1.5rem', maxWidth: '520px', margin: '0 auto 1.5rem' }}
                  >
                    {t.noFilterDesc}
                  </p>
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => {
                      setGenLanguage(quizLang);
                      setShowGenerateModal(true);
                    }}
                    className="quiz-create-cta"
                    style={{ padding: '0.68rem 1.6rem', borderRadius: '9999px' }}
                  >
                    {t.createNowBtn}
                  </button>
                </div>
              )
            ) : (
              <div className="quiz-catalog-grid">
                {selectedDomain === 'custom' && (
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => {
                      setGenLanguage(quizLang);
                      setShowGenerateModal(true);
                    }}
                    className="quiz-create-dashed-card"
                  >
                    <Plus size={26} strokeWidth={1.75} aria-hidden="true" />
                    <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.12rem', fontWeight: 700 }}>
                      {t.createCustomQuizCard}
                    </span>
                    <span style={{ fontFamily: 'var(--font-mulish-sans)', fontSize: '0.84rem', color: 'var(--text-dust)', maxWidth: '280px' }}>
                      {t.createCustomQuizHint}
                    </span>
                  </button>
                )}
                {visibleQuizzes.map((quiz, cardIndex) => {
                  const domainMeta = domainLabels[quiz.domain] || domainLabels.general;
                  const isUserCreated = Boolean(
                    quiz.isDynamic ||
                      quiz.domain === 'custom' ||
                      quiz.tags?.includes('user-created') ||
                      quiz.tags?.includes('custom') ||
                      quiz.tags?.includes('your-quiz')
                  );
                  const localizedSummary = localizeQuizSummaryText(
                    quiz.title,
                    quiz.description,
                    quizLang,
                    isUserCreated
                  );
                  const isCompletedByUser = Boolean(
                    userQuizStats &&
                      (userQuizStats.completedQuizIds.includes(quiz.id) ||
                        userQuizStats.completedQuizTitles.includes(quiz.title))
                  );
                  const darkMutedBorder = getQuizDarkMutedAccent(quiz.domain);
                  const heritageAccent = getQuizHeritageAccent(quiz.domain);
                  const difficultyDots =
                    quiz.difficulty === 'advanced'
                      ? 3
                      : quiz.difficulty === 'intermediate'
                        ? 2
                        : 1;
                  const diffLabelText =
                    quiz.difficulty === 'beginner'
                      ? quizLang !== 'en'
                        ? difficultyLabels.beginner
                        : 'Beginner'
                      : difficultyLabels[quiz.difficulty] || quiz.difficulty;
                  const qCount = quiz.questionCount || 10;
                  const durationMins =
                    quiz.durationMinutes ?? Math.max(5, Math.round(qCount * 0.5));
                  const rewardCoins = quiz.rewardCoins ?? qCount * 5;
                  const bestScore =
                    userQuizStats?.bestScoresByQuiz?.[quiz.id] ||
                    userQuizStats?.bestScoresByQuiz?.[quiz.title];
                  const fillPercent = bestScore
                    ? Math.min(100, Math.max(0, bestScore.percentage))
                    : isCompletedByUser
                      ? 100
                      : 0;

                  return (
                    <div
                      key={quiz.id}
                      className="temple-card temple-card-interactive ayurveda-plant-card quiz-catalog-card"
                      style={{
                        '--quiz-left-accent': heritageAccent,
                        '--quiz-left-accent-dark': darkMutedBorder,
                      } as React.CSSProperties}
                      onClick={() => handleStartQuiz(quiz.id, false, quiz.title)}
                    >
                      <div style={{ flex: 1 }}>
                        {/* Header Row: Category Pill + 3-Dot Difficulty Meter */}
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '8px',
                            flexWrap: 'wrap',
                          }}
                        >
                          <span
                            className="quiz-domain-badge"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              maxWidth: '64%',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                            title={domainMeta.label}
                          >
                            <VedicDomainIcon domain={quiz.domain} size={13} />
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {domainMeta.label}
                            </span>
                          </span>

                          <span className="quiz-diff-meter" aria-label={`Difficulty: ${diffLabelText}`}>
                            <span className="quiz-diff-dots" aria-hidden="true">
                              {[1, 2, 3].map((dotIdx) => (
                                <span
                                  key={dotIdx}
                                  className={`quiz-diff-dot ${dotIdx <= difficultyDots ? 'filled' : 'empty'}`}
                                />
                              ))}
                            </span>
                            <span className="quiz-diff-meter-label">{diffLabelText}</span>
                          </span>
                        </div>

                        {/* Title */}
                        <h3 className="quiz-card-title">
                          {localizedSummary.title}
                        </h3>

                        {/* Description */}
                        {localizedSummary.description && (
                          <p className="quiz-card-desc">
                            {localizedSummary.description}
                          </p>
                        )}
                      </div>

                      {/* Middle Stats, Progress Bar & Footer */}
                      <div>
                        {/* Metadata Strip */}
                        <div className="quiz-stats-strip">
                          <span className="quiz-stats-item">
                            <Clock size={13} strokeWidth={1.5} className="quiz-stats-icon" aria-hidden="true" />
                            <span>{durationMins} {t.minSuffix}</span>
                          </span>
                          <span className="quiz-stats-sep" aria-hidden="true">·</span>
                          <span className="quiz-stats-item">
                            <FileCheck2 size={13} strokeWidth={1.5} className="quiz-stats-icon" aria-hidden="true" />
                            <span>{qCount} {t.questionsSuffix}</span>
                          </span>
                          <span className="quiz-stats-sep" aria-hidden="true">·</span>
                          <span className="quiz-stats-item">
                            <Coins size={13} strokeWidth={1.5} className="quiz-stats-icon" aria-hidden="true" />
                            <span>+{rewardCoins} {t.coinsSuffix}</span>
                          </span>
                        </div>

                        {/* Progress Section */}
                        <div className="quiz-progress-block">
                          <div className={`quiz-progress-label ${!isCompletedByUser && !bestScore ? 'not-started' : ''}`}>
                            {bestScore
                              ? t.bestScoreLabel(bestScore.percentage, bestScore.score, bestScore.totalQuestions)
                              : isCompletedByUser
                                ? t.completedTag
                                : t.notStartedLabel}
                          </div>
                          <div className="quiz-progress-track" role="progressbar" aria-valuenow={fillPercent} aria-valuemin={0} aria-valuemax={100}>
                            <div className="quiz-progress-fill" style={{ width: `${fillPercent}%` }} />
                          </div>
                        </div>

                        {/* Footer Action Row */}
                        <div className="quiz-card-footer">
                          <button
                            type="button"
                            suppressHydrationWarning
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStartQuiz(quiz.id, false, quiz.title);
                            }}
                            className={`btn-outline-sacred card-action-link quiz-start-btn ${
                              isCompletedByUser ? 'quiz-cta-retake' : 'quiz-cta-start'
                            }`}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                            }}
                          >
                            <span>{(isCompletedByUser ? t.retakeBtn : t.startBtn).replace(/\s*→\s*$/, '')}</span>
                            <span className="action-arrow">→</span>
                          </button>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            {isCompletedByUser && (
                              <span className="quiz-completed-badge">
                                <Check size={11} strokeWidth={2.5} aria-hidden="true" />
                                <span>{t.completedTag}</span>
                              </span>
                            )}
                            <span className="quiz-card-number">
                              {t.quizNumberLabel(cardIndex + 1)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            DYNAMIC AI QUIZ GENERATION MODAL
        ========================================================================== */}
        {showGenerateModal && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(43, 33, 24, 0.32)',
              backdropFilter: 'blur(8px)',
              zIndex: 100,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0.75rem',
            }}
          >
            <div
              className="temple-card quiz-modal-card"
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '0.5rem',
                }}
              >
                <h3
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.22rem',
                    color: 'var(--gold-sacred)',
                    margin: 0,
                  }}
                >
                  {t.modalTitle}
                </h3>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setShowGenerateModal(false)}
                  aria-label="Close modal"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-dust)',
                    fontSize: '1.25rem',
                    cursor: 'pointer',
                    padding: '0.2rem',
                  }}
                >
                  ×
                </button>
              </div>

              <p style={{ color: 'var(--text-dust)', fontSize: '0.84rem', marginBottom: '1rem', lineHeight: 1.45 }}>
                {t.modalDesc}
              </p>

              <form onSubmit={handleGenerateAIQuiz}>
                {/* 2-Column Grid: Topic Picker & Language Picker */}
                <div className="quiz-modal-grid-2col">
                  <div>
                    <label
                      htmlFor="create-quiz-topic"
                      style={{
                        display: 'block',
                        fontSize: '0.8rem',
                        marginBottom: '0.35rem',
                        color: 'var(--text-vellum)',
                        fontWeight: 600,
                      }}
                    >
                      {t.topicLabel}
                    </label>
                    <select
                      id="create-quiz-topic"
                      value={genDomain}
                      onChange={(e) => {
                        setGenDomain(e.target.value);
                        setGenTopic('');
                      }}
                      style={{
                        width: '100%',
                        background: 'var(--surface-input)',
                        border: '1px solid var(--border-subtle)',
                        color: 'var(--text-vellum)',
                        padding: '0.52rem 0.7rem',
                        borderRadius: '8px',
                        fontSize: '0.84rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    >
                      <option value="gita">{domainLabels.gita.label}</option>
                      <option value="chanakya">{domainLabels.chanakya.label}</option>
                      <option value="upanishads">{domainLabels.upanishads.label}</option>
                      <option value="ayurveda">{domainLabels.ayurveda.label}</option>
                      <option value="mahabharata">{domainLabels.mahabharata.label}</option>
                      <option value="ramayana">{domainLabels.ramayana.label}</option>
                      <option value="panchatantra">{domainLabels.panchatantra.label}</option>
                      <option value="yoga">{domainLabels.yoga.label}</option>
                      <option value="general">{domainLabels.general.label}</option>
                    </select>
                  </div>

                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '0.8rem',
                        marginBottom: '0.35rem',
                        color: 'var(--text-vellum)',
                        fontWeight: 600,
                      }}
                    >
                      {t.modalLanguageLabel}
                    </label>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: '0.4rem',
                      }}
                    >
                      {(['en', 'hi', 'gu'] as const).map((langOpt) => {
                        const isSel = genLanguage === langOpt;
                        return (
                          <button
                            key={langOpt}
                            type="button"
                            onClick={() => setGenLanguage(langOpt)}
                            style={{
                              padding: '0.5rem 0.35rem',
                              borderRadius: '9999px',
                              border: `1px solid ${isSel ? 'rgba(216, 188, 122, 0.65)' : 'rgba(198, 164, 92, 0.3)'}`,
                              background: isSel ? 'rgba(198, 164, 92, 0.12)' : 'transparent',
                              color: isSel ? 'var(--gold-radiance)' : 'var(--text-vellum)',
                              fontWeight: isSel ? 600 : 500,
                              fontSize: '0.8rem',
                              cursor: 'pointer',
                            }}
                          >
                            {langOpt === 'en' ? 'English' : langOpt === 'hi' ? 'हिन्दी' : 'ગુજરાતી'}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Difficulty (Easy / Medium) & Number of Questions */}
                <div className="quiz-modal-grid-2col" style={{ marginBottom: '1.15rem' }}>
                  <div>
                    <label
                      htmlFor="create-quiz-level"
                      style={{
                        display: 'block',
                        fontSize: '0.8rem',
                        marginBottom: '0.35rem',
                        color: 'var(--text-vellum)',
                        fontWeight: 600,
                      }}
                    >
                      {t.modalDifficultyLabel}
                    </label>
                    <select
                      id="create-quiz-level"
                      value={genDifficulty}
                      onChange={(e) => setGenDifficulty(e.target.value as 'beginner' | 'intermediate')}
                      style={{
                        width: '100%',
                        background: 'var(--surface-input)',
                        border: '1px solid var(--border-subtle)',
                        color: 'var(--text-vellum)',
                        padding: '0.52rem 0.7rem',
                        borderRadius: '8px',
                        fontSize: '0.84rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    >
                      <option value="beginner">{t.diffEasy}</option>
                      <option value="intermediate">{t.diffMedium}</option>
                    </select>
                  </div>

                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '0.8rem',
                        marginBottom: '0.35rem',
                        color: 'var(--text-vellum)',
                        fontWeight: 600,
                      }}
                    >
                      {t.questionCountLabel}
                    </label>
                    <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                      {[3, 5, 8, 10, 15].map((num) => (
                        <button
                          key={num}
                          type="button"
                          suppressHydrationWarning
                          onClick={() => setGenCount(num)}
                          style={{
                            flex: 1,
                            minWidth: '34px',
                            padding: '0.48rem 0.25rem',
                            borderRadius: '9999px',
                            border: `1px solid ${genCount === num ? 'rgba(216, 188, 122, 0.65)' : 'rgba(198, 164, 92, 0.25)'}`,
                            background: genCount === num ? 'rgba(198, 164, 92, 0.14)' : 'transparent',
                            color: genCount === num ? 'var(--gold-radiance)' : 'var(--text-vellum)',
                            fontWeight: genCount === num ? 700 : 500,
                            fontSize: '0.82rem',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Modal Buttons */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setShowGenerateModal(false)}
                    style={{
                      background: 'transparent',
                      border: '1px solid rgba(198, 164, 92, 0.28)',
                      color: 'var(--text-vellum)',
                      padding: '0.48rem 1.15rem',
                      borderRadius: '9999px',
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                    }}
                  >
                    {t.cancel}
                  </button>

                  <button
                    type="submit"
                    suppressHydrationWarning
                    disabled={isGenerating}
                    style={{
                      padding: '0.5rem 1.4rem',
                      borderRadius: '9999px',
                      border: '1px solid rgba(198, 164, 92, 0.55)',
                      background: 'rgba(198, 164, 92, 0.14)',
                      color: 'var(--gold-radiance)',
                      fontWeight: 600,
                      fontSize: '0.86rem',
                      opacity: isGenerating ? 0.6 : 1,
                      cursor: isGenerating ? 'wait' : 'pointer',
                    }}
                  >
                    {isGenerating ? t.synthesizingCount(genCount) : t.generateStart()}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* =========================================================================
            EXIT ASSESSMENT CONFIRMATION MODAL
        ========================================================================== */}
        {showExitConfirmModal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Confirm exit assessment"
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(43, 33, 24, 0.32)',
              backdropFilter: 'blur(6px)',
              zIndex: 10000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem',
            }}
            onClick={() => setShowExitConfirmModal(false)}
          >
            <div
              className="temple-card"
              style={{
                maxWidth: '420px',
                width: '100%',
                background: 'var(--surface-modal)',
                backdropFilter: 'blur(18px)',
                border: '1px solid var(--border-strong)',
                borderRadius: '16px',
                padding: '1.5rem',
                boxShadow: 'var(--shadow-elevated)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3
                style={{
                  fontFamily: 'var(--font-serif)',
                  color: 'var(--gold-radiance)',
                  fontSize: '1.15rem',
                  marginTop: 0,
                  marginBottom: '0.55rem',
                }}
              >
                {t.exitConfirmTitle}
              </h3>
              <p
                style={{
                  color: 'var(--text-dust)',
                  fontSize: '0.9rem',
                  lineHeight: 1.5,
                  marginBottom: '1.25rem',
                }}
              >
                {t.exitConfirmBody}
              </p>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setShowExitConfirmModal(false)}
                  style={{
                    background: 'transparent',
                    border: '1px solid rgba(198, 164, 92, 0.3)',
                    color: 'var(--text-vellum)',
                    padding: '0.5rem 1rem',
                    borderRadius: '20px',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  {t.continueQuiz}
                </button>
                <button
                  type="button"
                  onClick={() => void confirmExitAssessment()}
                  className="gold-button"
                  style={{
                    padding: '0.5rem 1.15rem',
                    borderRadius: '20px',
                    fontSize: '0.85rem',
                  }}
                >
                  {t.yesExit}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
