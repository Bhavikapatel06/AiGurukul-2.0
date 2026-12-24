import {
  CreateQuizDTO,
  GenerateDynamicQuizInput,
  QuizAttemptDTO,
  QuizClientDTO,
  QuizDTO,
  QuizFilterParams,
  QuizQuestionDTO,
  QuizSessionDTO,
  QuizSummaryDTO,
  SaveQuizSessionInput,
  SubmitQuizAttemptInput,
  BadRequestError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  QuizDomain,
} from '@ai-gurukul/types';
import { QuizRepository } from '../repositories/quiz.repository.js';
import { QuizAttemptRepository } from '../repositories/quiz-attempt.repository.js';
import { QuizSessionRepository } from '../repositories/quiz-session.repository.js';
import { AIProvider } from '@ai-gurukul/ai';
import mongoose, { Types } from 'mongoose';
import { RAGService } from './rag.service.js';
import { DocumentChunkModel } from '@ai-gurukul/database';
import {
  DYNAMIC_BILINGUAL_BANKS,
  BilingualQuizBankItem,
} from './dynamic-quiz-banks.js';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
export class QuizService {
  private quizRepo: QuizRepository;
  private attemptRepo: QuizAttemptRepository;
  private sessionRepo: QuizSessionRepository;
  private aiProvider?: AIProvider;
  private ragService?: RAGService;

  constructor(
    quizRepo: QuizRepository,
    attemptRepo: QuizAttemptRepository,
    aiProvider?: AIProvider,
    ragService?: RAGService,
    sessionRepo?: QuizSessionRepository
  ) {
    this.quizRepo = quizRepo;
    this.attemptRepo = attemptRepo;
    this.sessionRepo = sessionRepo || new QuizSessionRepository();
    this.aiProvider = aiProvider;
    this.ragService = ragService;
  }

  public async ensureSeeded(): Promise<number> {
    return this.quizRepo.ensureSeeded();
  }

  public async getQuizzes(
    params: QuizFilterParams,
    viewerUserId?: string,
    viewerRole?: string
  ): Promise<{ quizzes: QuizSummaryDTO[]; total: number; page: number; limit: number }> {
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, Math.min(100, params.limit || 20));

    const { quizzes, total } = await this.quizRepo.findFiltered(
      params,
      viewerUserId,
      viewerRole
    );
    return {
      quizzes: quizzes.map((q) => q.toSummaryDTO()),
      total,
      page,
      limit,
    };
  }

  public async getQuizById(
    id: string,
    viewerUserId?: string,
    viewerRole?: string
  ): Promise<QuizClientDTO> {
    const quiz = Types.ObjectId.isValid(id)
      ? await this.quizRepo.findById(id)
      : await this.quizRepo.findByCanonicalRef(id);

    if (!quiz || !quiz.isActive) {
      throw new NotFoundError('Quiz not found or currently inactive');
    }

    const isPrivate = quiz.isDynamic || quiz.isShared === false;
    if (isPrivate) {
      if (!viewerUserId) {
        throw new UnauthorizedError('Authentication required to access this private quiz');
      }
      if (viewerRole !== 'admin' && quiz.ownerId?.toString() !== viewerUserId) {
        throw new ForbiddenError('You do not have permission to access this private quiz');
      }
    }

    return quiz.toClientDTO();
  }

  public async getQuizFullById(id: string): Promise<QuizDTO> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestError('Invalid Quiz ID format');
    }

    const quiz = await this.quizRepo.findById(id);
    if (!quiz) {
      throw new NotFoundError('Quiz not found');
    }

    return quiz.toDTO();
  }

  public async createQuiz(
    data: CreateQuizDTO,
    userId?: string,
    userRole?: string
  ): Promise<QuizDTO> {
    const isShared = userRole === 'admin' ? (data.isShared ?? true) : false;
    const quiz = await this.quizRepo.createQuiz({
      ...data,
      ownerId: userId,
      isShared,
    });
    return quiz.toDTO();
  }

  public async submitAttempt(
    input: SubmitQuizAttemptInput,
    userId?: string,
    userRole?: string
  ): Promise<QuizAttemptDTO> {
    if (!userId || !Types.ObjectId.isValid(userId)) {
      throw new UnauthorizedError('Authenticated user is required to submit a quiz attempt');
    }

    const quiz = Types.ObjectId.isValid(input.quizId)
      ? await this.quizRepo.findById(input.quizId)
      : await this.quizRepo.findByCanonicalRef(input.quizId);

    if (!quiz) {
      throw new NotFoundError('Quiz not found');
    }

    const isPrivate = quiz.isDynamic || quiz.isShared === false;
    if (isPrivate && userRole !== 'admin' && quiz.ownerId?.toString() !== userId) {
      throw new ForbiddenError('You do not have permission to submit an attempt for this quiz');
    }

    const resolvedQuizId = quiz._id.toString();
    if (input.clientSubmissionId) {
      const existingAttempt = await this.attemptRepo.findByUserAndClientSubmissionId(
        userId,
        resolvedQuizId,
        input.clientSubmissionId
      );
      if (existingAttempt) {
        return existingAttempt.toDTO();
      }
    }

    const answerMap = new Map<number, number>();
    for (const ans of input.answers || []) {
      if (
        typeof ans.questionIndex === 'number' &&
        Number.isInteger(ans.questionIndex) &&
        ans.questionIndex >= 0 &&
        ans.questionIndex < quiz.questions.length
      ) {
        answerMap.set(ans.questionIndex, ans.selectedIndex);
      }
    }

    let score = 0;
    const evaluatedAnswers: Array<{
      questionIndex: number;
      questionText: string;
      options: string[];
      selectedIndex: number;
      correctIndex: number;
      isCorrect: boolean;
      explanation: string;
      sourceRef?: string;
    }> = [];

    const weakAreas: string[] = [];

    quiz.questions.forEach((q, idx) => {
      const rawSelected = answerMap.has(idx) ? answerMap.get(idx)! : -1;
      const selectedIndex =
        rawSelected >= 0 && rawSelected < q.options.length ? rawSelected : -1;
      const isCorrect = selectedIndex === q.correctIndex;

      if (isCorrect) {
        score++;
      } else {
        const areaLabel = q.sourceRef || `${quiz.domain.toUpperCase()} Q${idx + 1}`;
        if (!weakAreas.includes(areaLabel)) {
          weakAreas.push(areaLabel);
        }
      }

      evaluatedAnswers.push({
        questionIndex: idx,
        questionText: q.questionText,
        options: [...q.options],
        selectedIndex,
        correctIndex: q.correctIndex,
        isCorrect,
        explanation: q.explanation,
        sourceRef: q.sourceRef,
      });
    });

    const totalQuestions = quiz.questions.length;
    const percentage = Math.round((score / totalQuestions) * 100);
    const passed = percentage >= 60;
    const rewardUnlocked = score === totalQuestions && totalQuestions > 0;

    let attemptDoc;
    try {
      attemptDoc = await this.attemptRepo.recordAttempt({
        userId: new Types.ObjectId(userId),
        quizId: new Types.ObjectId(resolvedQuizId),
        quizTitle: quiz.title,
        quizTopic: quiz.domain,
        domain: quiz.domain,
        difficulty: quiz.difficulty,
        score,
        totalQuestions,
        percentage,
        passed,
        rewardUnlocked,
        submissionStatus: input.submissionStatus || 'submitted',
        answers: evaluatedAnswers,
        weakAreas,
        timeSpentSeconds: Math.max(0, input.timeSpentSeconds || 0),
        startTime: input.startTimeMs ? new Date(input.startTimeMs) : undefined,
        remainingTimeSeconds: Math.max(0, input.remainingSeconds || 0),
        clientSubmissionId: input.clientSubmissionId,
        completedAt: new Date(),
      });
    } catch (err: any) {
      // Idempotency under simultaneous double-submission race with the same clientSubmissionId
      if (err?.code === 11000 && input.clientSubmissionId) {
        const existingAttempt = await this.attemptRepo.findByUserAndClientSubmissionId(
          userId,
          resolvedQuizId,
          input.clientSubmissionId
        );
        if (existingAttempt) {
          await this.sessionRepo.markSubmitted(userId, resolvedQuizId).catch(() => {});
          return existingAttempt.toDTO();
        }
      }
      throw err;
    }

    // Mark active user quiz session submitted (non-blocking if session absent)
    await this.sessionRepo.markSubmitted(userId, resolvedQuizId).catch(() => {});
    if (input.quizId !== resolvedQuizId) {
      await this.sessionRepo.markSubmitted(userId, input.quizId).catch(() => {});
    }

    return attemptDoc.toDTO();
  }

  public async getUserAttempts(userId: string, limit = 20): Promise<QuizAttemptDTO[]> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestError('Invalid User ID format');
    }

    const attempts = await this.attemptRepo.findByUser(userId, limit);
    return attempts.map((a) => a.toDTO());
  }

  public async getAttemptById(
    attemptId: string,
    viewerUserId?: string,
    viewerRole?: string
  ): Promise<QuizAttemptDTO> {
    if (!viewerUserId) {
      throw new UnauthorizedError('Authentication required to view quiz attempts');
    }
    if (!Types.ObjectId.isValid(attemptId)) {
      throw new BadRequestError('Invalid Attempt ID format');
    }

    const attempt = await this.attemptRepo.findById(attemptId);
    if (!attempt) {
      throw new NotFoundError('Quiz attempt not found');
    }

    if (viewerRole !== 'admin' && attempt.userId?.toString() !== viewerUserId) {
      throw new ForbiddenError('You do not have permission to access another user\'s quiz attempt');
    }

    return attempt.toDTO();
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
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestError('Invalid User ID format');
    }

    return this.attemptRepo.getUserStats(userId);
  }

  public async saveQuizSession(
    userId: string,
    input: SaveQuizSessionInput
  ): Promise<QuizSessionDTO> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestError('Invalid User ID format');
    }
    const doc = await this.sessionRepo.upsertSession(userId, input);
    return doc.toDTO();
  }

  public async getActiveQuizSession(userId: string): Promise<QuizSessionDTO | null> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestError('Invalid User ID format');
    }
    const doc = await this.sessionRepo.findActiveSessionByUser(userId);
    return doc ? doc.toDTO() : null;
  }

  public async deleteQuizSession(userId: string, quizId: string): Promise<void> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestError('Invalid User ID format');
    }
    await this.sessionRepo.deleteUserQuizSession(userId, quizId);
  }

  public async generateDynamicQuiz(
    input: GenerateDynamicQuizInput,
    userId?: string
  ): Promise<QuizClientDTO> {
    if (!userId || !Types.ObjectId.isValid(userId)) {
      throw new UnauthorizedError('Authentication required to generate a personal quiz');
    }
    let domain: QuizDomain = input.domain || 'gita';
    if (input.guru) {
      const g = input.guru.toLowerCase();
      if (g.includes('krishna')) domain = 'gita';
      else if (g.includes('chanakya')) domain = 'chanakya';
      else if (g.includes('charak')) domain = 'ayurveda';
      else if (g.includes('vyasa')) domain = 'mahabharata';
      else if (g.includes('patanjali')) domain = 'yoga';
    }

    const difficulty = input.difficulty || 'intermediate';
    const language = input.language === 'hi' ? 'hi' : input.language === 'gu' ? 'gu' : 'en';
    const isHindi = language === 'hi';
    const isGujarati = language === 'gu';
    const questionCount = Math.min(15, Math.max(1, input.questionCount || 5));
    const topic = input.topic ? input.topic.trim() : `${domain.toUpperCase()} Wisdom`;

    // Collect previously generated questions for this user + explicit exclusions so cards never repeat
    const excludedNormalized = new Set<string>();
    if (Array.isArray(input.excludeQuestionTexts)) {
      for (const qText of input.excludeQuestionTexts) {
        const norm = String(qText || '').toLowerCase().trim();
        if (norm) excludedNormalized.add(norm);
      }
    }
    const repoAny = this.quizRepo as any;
    if (typeof repoAny.findUserDynamicQuestionTexts === 'function') {
      try {
        const prevTexts: string[] = await repoAny.findUserDynamicQuestionTexts(userId);
        for (const t of prevTexts) {
          const norm = String(t || '').toLowerCase().trim();
          if (norm) excludedNormalized.add(norm);
        }
      } catch {
        // Non-fatal
      }
    }

    // 1. Retrieve authentic source passages from RAG knowledge base
    interface SourcePassage {
      canonicalReference: string;
      title: string;
      author?: string;
      text: string;
    }

    const sourcePassages: SourcePassage[] = [];
    const seenRefs = new Set<string>();

    if (this.ragService) {
      try {
        const searchQuery = `${topic} ${input.guru || ''} ${domain}`.trim();
        const ragRes = await this.ragService.query({
          query: searchQuery,
          domainFilter: domain === 'yoga' ? 'yoga' : domain,
          topK: Math.max(15, questionCount * 2),
          minScore: 0.02,
        });

        if (ragRes?.citations && ragRes.citations.length > 0) {
          for (const r of ragRes.citations) {
            const ref = r.canonicalReference || `${domain.toUpperCase()}`;
            if (!seenRefs.has(ref)) {
              seenRefs.add(ref);
              sourcePassages.push({
                canonicalReference: ref,
                title: r.documentTitle || `${domain.toUpperCase()} Canonical Scripture`,
                author: r.author,
                text: r.snippet,
              });
            }
          }
        }
      } catch {
        // Fallback to direct DB query
      }
    }

    // Supplement with database canonical chunks for the domain if needed
    if (sourcePassages.length < 3 && mongoose.connection?.readyState === 1) {
      try {
        const compatibleDomains: string[] = [domain];
        if (domain === 'yoga') compatibleDomains.push('classical_texts', 'yoga');
        if (domain === 'gita') compatibleDomains.push('mahabharata', 'gita');

        const queryObj: any = {
          $or: [{ 'metadata.domain': { $in: compatibleDomains } }],
        };
        if (topic && topic !== `${domain.toUpperCase()} Wisdom`) {
          const escaped = topic.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          queryObj.$or.push({ text: new RegExp(escaped, 'i') });
        }

        const dbChunks = await DocumentChunkModel.find(queryObj)
          .limit(Math.max(20, questionCount * 2))
          .lean()
          .exec();
        for (const c of dbChunks) {
          const meta = (c.metadata as any) || {};
          const ref = c.canonicalReference || meta.focus || `${domain.toUpperCase()}`;
          if (!seenRefs.has(ref)) {
            seenRefs.add(ref);
            sourcePassages.push({
              canonicalReference: ref,
              title: meta.title || `${domain.toUpperCase()} Scripture`,
              author: meta.author,
              text: c.text,
            });
          }
        }
      } catch {
        // Continue
      }
    }

    // If still no direct document chunks found, provide canonical authentic reference passages from domain question banks
    if (sourcePassages.length === 0) {
      const bank = DYNAMIC_BILINGUAL_BANKS[domain] || DYNAMIC_BILINGUAL_BANKS.general;
      for (const q of bank.slice(0, 6)) {
        sourcePassages.push({
          canonicalReference: q.sourceRef || `${domain.toUpperCase()}`,
          title: `${domain.toUpperCase()} Canonical Wisdom`,
          text: `${q.questionText} ${q.explanation}`,
        });
      }
    }

    // 2. Generate Easy/Medium short Q&A grounded strictly in retrieved source material
    let generatedQuestions: QuizQuestionDTO[] = [];
    const seenTexts = new Set<string>();

    if (this.aiProvider && this.aiProvider.providerName !== 'local') {
      try {
        const sourceContext = sourcePassages
          .map(
            (p, i) =>
              `[Passage ${i + 1}] (${p.canonicalReference} - ${p.title}${p.author ? ` by ${p.author}` : ''}):\n${p.text}`
          )
          .join('\n\n');

        const diffDesc =
          difficulty === 'beginner' ? 'Easy' : 'Easy and Medium (balanced mix)';

        const prompt = `You are an authentic Vedic and ancient Indian scripture teacher.
Generate an interactive multiple choice quiz with exactly ${questionCount} unique questions.
Target Language: ${isHindi ? 'Hindi (write questionText, all 4 options, and explanation strictly in clear Devanagari Hindi)' : isGujarati ? 'Gujarati (write questionText, all 4 options, and explanation strictly in clear Gujarati script)' : 'English'}.
Difficulty Level: ${diffDesc} ONLY (never complex or trick questions).

CONCISE Q&A & UNIQUENESS RULES:
1. Keep every question SHORT and direct (maximum 15 words).
2. Keep every answer option VERY SHORT (1 to 6 words maximum — no long sentences).
3. Keep explanation concise (1 short sentence).
4. Ground every question, option, answer, and citation strictly in the passages below.
5. Make every question distinct; do NOT repeat previously generated questions.
6. Provide 4 short options and zero-based correctIndex (0 to 3).

Retrieved Authentic Source Passages:
${sourceContext}

Format the response strictly as valid JSON array of objects without markdown backticks:
[
  {
    "questionText": "Short question?",
    "options": ["Short A", "Short B", "Short C", "Short D"],
    "correctIndex": 0,
    "explanation": "Brief 1-sentence explanation",
    "sourceRef": "Canonical citation from the passage"
  }
]`;

        const responseText = await this.aiProvider.generateCompletion([
          { role: 'system', content: 'You are an authoritative Sanskrit and Vedic scholar.' },
          { role: 'user', content: prompt },
        ]);

        const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
        const jsonMatch = responseText.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          if (Array.isArray(parsed) && parsed.length > 0) {
            for (const item of parsed) {
              const qText = String(item.questionText || '').trim();
              const lowerQ = qText.toLowerCase();
              const rawOpts: string[] = Array.isArray(item.options)
                ? item.options.map((o: unknown) => String(o).trim())
                : [];
              const languageOk = isHindi
                ? /[\u0900-\u097F]/.test(qText)
                : isGujarati
                  ? /[\u0A80-\u0AFF]/.test(qText)
                  : true;
              const brevityOk =
                wordCount(qText) <= 22 && rawOpts.every((opt) => wordCount(opt) >= 1 && wordCount(opt) <= 8);

              if (
                qText &&
                languageOk &&
                brevityOk &&
                !seenTexts.has(lowerQ) &&
                !excludedNormalized.has(lowerQ) &&
                rawOpts.length >= 2
              ) {
                seenTexts.add(lowerQ);
                generatedQuestions.push({
                  questionIndex: generatedQuestions.length,
                  difficulty: difficulty === 'beginner' ? 'Easy' : 'Medium',
                  questionText: qText,
                  options: rawOpts,
                  correctIndex:
                    typeof item.correctIndex === 'number' &&
                    item.correctIndex >= 0 &&
                    item.correctIndex < rawOpts.length
                      ? item.correctIndex
                      : 0,
                  explanation: String(
                    item.explanation ||
                      (isHindi
                        ? 'प्रामाणिक वैदिक संदर्भ पर आधारित।'
                        : isGujarati
                          ? 'પ્રામાણિક વૈદિક સંદર્ભ પર આધારિત.'
                          : 'Grounded in retrieved canonical passage.')
                  ).trim(),
                  sourceRef: item.sourceRef
                    ? String(item.sourceRef).trim()
                    : sourcePassages[generatedQuestions.length % sourcePassages.length]?.canonicalReference,
                });
              }

              if (generatedQuestions.length >= questionCount) break;
            }
          }
        }
      } catch {
        // Fallback to grounded bilingual bank
      }
    }

    // Supplement/fallback from bilingual short Easy/Medium banks while preventing duplicate questions
    const appendFromBank = (items: BilingualQuizBankItem[], skipExcluded: boolean) => {
      for (const q of items) {
        if (generatedQuestions.length >= questionCount) break;
        const localizedQ = isHindi ? q.questionTextHi : q.questionText;
        const normLocalized = localizedQ.toLowerCase().trim();
        const normEn = q.questionText.toLowerCase().trim();
        const normHi = q.questionTextHi.toLowerCase().trim();

        if (seenTexts.has(normLocalized) || seenTexts.has(normEn) || seenTexts.has(normHi)) {
          continue;
        }
        if (
          skipExcluded &&
          (excludedNormalized.has(normEn) || excludedNormalized.has(normHi))
        ) {
          continue;
        }

        seenTexts.add(normLocalized);
        generatedQuestions.push({
          questionIndex: generatedQuestions.length,
          difficulty: q.level,
          questionText: localizedQ,
          options: [...(isHindi ? q.optionsHi : q.options)],
          correctIndex: q.correctIndex,
          explanation: isHindi ? q.explanationHi : q.explanation,
          sourceRef:
            q.sourceRef ||
            sourcePassages[generatedQuestions.length % (sourcePassages.length || 1)]?.canonicalReference,
        });
      }
    };

    if (generatedQuestions.length < questionCount) {
      const domainBank = DYNAMIC_BILINGUAL_BANKS[domain] || DYNAMIC_BILINGUAL_BANKS.general;
      const primaryLevel: 'Easy' | 'Medium' = difficulty === 'beginner' ? 'Easy' : 'Medium';
      const secondaryLevel: 'Easy' | 'Medium' = primaryLevel === 'Easy' ? 'Medium' : 'Easy';

      const primaryDomainPool = shuffleArray(domainBank.filter((q) => q.level === primaryLevel));
      const secondaryDomainPool = shuffleArray(domainBank.filter((q) => q.level === secondaryLevel));
      const generalPool = shuffleArray(DYNAMIC_BILINGUAL_BANKS.general);

      // 1st pass: strictly unseen questions in domain (preferred level, then other Easy/Medium)
      appendFromBank(primaryDomainPool, true);
      appendFromBank(secondaryDomainPool, true);
      // 2nd pass: unseen questions from general Vedic pool
      appendFromBank(generalPool, true);
      // 3rd pass (only if user has exhausted all 15+ unique questions in domain & general): reuse without duplicates inside this quiz
      appendFromBank(primaryDomainPool, false);
      appendFromBank(secondaryDomainPool, false);
      appendFromBank(generalPool, false);
    }

    // If source data cannot support requested count, explain limitation explicitly
    if (generatedQuestions.length < questionCount) {
      throw new BadRequestError(
        `Unable to generate the requested ${questionCount} questions from the current knowledge base (only ${generatedQuestions.length} valid grounded questions could be generated). Please select a broader topic or lower question count.`
      );
    }

    // Ensure sequential 0-based question indices
    generatedQuestions = generatedQuestions.map((q, idx) => ({
      ...q,
      questionIndex: idx,
    }));

    const topicName = input.topic ? input.topic.trim() : `${domain.toUpperCase()} Wisdom`;
    const diffLabel =
      difficulty === 'beginner' ? 'EASY' : difficulty === 'intermediate' ? 'MEDIUM' : 'MEDIUM';
    const diffLabelHi = difficulty === 'beginner' ? 'सरल' : 'मध्यम';
    const diffLabelGu = difficulty === 'beginner' ? 'સરળ' : 'મધ્યમ';

    const title = isHindi
      ? `${topicName} (${diffLabelHi})`
      : isGujarati
        ? `${topicName} (${diffLabelGu})`
        : `${topicName} (${diffLabel})`;
    const description = isHindi
      ? `"${topicName}" विषय पर आधारित संक्षिप्त वैदिक प्रश्नोत्तरी (${diffLabelHi} स्तर)।`
      : isGujarati
        ? `"${topicName}" વિષય પર આધારિત સંક્ષિપ્ત વૈદિક પ્રશ્નોત્તરી (${diffLabelGu} સ્તર).`
        : `Interactive custom assessment created from topic "${topic}", testing understanding of ${domain.toUpperCase()} concepts, verses, and practical wisdom.`;

    const savedQuiz = await this.quizRepo.createQuiz({
      title,
      description,
      domain,
      difficulty,
      questions: generatedQuestions,
      tags: [
        domain,
        'user-created',
        'custom',
        'your-quiz',
        'dynamic-rag',
        language,
        difficulty,
        ...topic.toLowerCase().split(/\s+/).slice(0, 3),
      ],
      isActive: true,
      isDynamic: true,
      ownerId: userId,
      isShared: false,
    });

    const clientQuiz = savedQuiz.toClientDTO();
    clientQuiz.localAnswerKey = generatedQuestions.map((q, idx) => ({
      questionIndex: idx,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      sourceRef: q.sourceRef,
    }));

    return clientQuiz;
  }
}
