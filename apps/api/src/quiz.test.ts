import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import { loadApiConfig } from '@ai-gurukul/config';
import { createLogger } from '@ai-gurukul/logging';
import {
  UserModel,
  QuizModel,
  QuizAttemptModel,
  QuizSessionModel,
  seedCanonicalQuizzes,
  CANONICAL_SEED_QUIZZES,
} from '@ai-gurukul/database';

describe('Vedic Quizzes & Dynamic Assessment Integration Tests (Phase 5B)', () => {
  const TEST_DB_URI =
    process.env.TEST_MONGODB_URI ||
    process.env.MONGODB_URI ||
    'mongodb://localhost:27017/aigurukul_quiz_test';

  const config = loadApiConfig({
    NODE_ENV: 'test',
    PORT: 5995,
    MONGODB_URI: TEST_DB_URI,
    MONGODB_DB_NAME: 'ai_gurukul_quiz_test',
    JWT_ACCESS_SECRET: 'test_jwt_access_secret_32_characters_long!',
    JWT_REFRESH_SECRET: 'test_jwt_refresh_secret_32_characters_long!',
    COOKIE_SECRET: 'test_cookie_secret_32_characters_long!',
  });

  const logger = createLogger({ name: 'test-quiz-api', level: 'silent' });
  let app: ReturnType<typeof createApp>;
  let seekerToken = '';
  let seekerId = '';
  let seekerBToken = '';
  let seekerBId = '';
  let seededQuizId = '';
  let seekerAttemptId = '';
  let seekerDynamicQuizId = '';

  const testUser = {
    email: 'quiz.sadhaka@vedictest.com',
    password: 'SacredPassword123!',
    displayName: 'Quiz Sadhaka',
    preferredPersona: 'krishna' as const,
  };

  const testUserB = {
    email: 'quiz.userb@vedictest.com',
    password: 'SacredPassword123!',
    displayName: 'Quiz User B',
    preferredPersona: 'chanakya' as const,
  };

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(TEST_DB_URI, { dbName: 'ai_gurukul_quiz_test' });
    }

    await UserModel.deleteMany({ email: { $in: [testUser.email, testUserB.email] } });
    await QuizModel.deleteMany({});
    await QuizAttemptModel.deleteMany({});
    await QuizSessionModel.deleteMany({});
    await QuizAttemptModel.collection
      .dropIndex('userId_1_quizId_1_clientSubmissionId_1')
      .catch(() => {});
    await QuizAttemptModel.syncIndexes().catch(() => {});

    // Seed canonical quizzes
    await seedCanonicalQuizzes();

    app = createApp({ config, logger });

    // Register test user A & user B
    const regRes = await request(app).post('/api/v1/auth/register').send(testUser);
    expect(regRes.status).toBe(201);
    seekerToken = regRes.body.data.tokens.accessToken;
    seekerId = regRes.body.data.user.id;

    const regBRes = await request(app).post('/api/v1/auth/register').send(testUserB);
    expect(regBRes.status).toBe(201);
    seekerBToken = regBRes.body.data.tokens.accessToken;
    seekerBId = regBRes.body.data.user.id;
  }, 25000);

  afterAll(async () => {
    await UserModel.deleteMany({ email: { $in: [testUser.email, testUserB.email] } });
    await QuizModel.deleteMany({});
    await QuizAttemptModel.deleteMany({});
    await QuizSessionModel.deleteMany({});
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }, 25000);

  it('GET /api/v1/quizzes returns list of canonical quizzes with pagination metadata', async () => {
    const res = await request(app).get('/api/v1/quizzes');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.pagination).toBeDefined();
    expect(res.body.pagination.total).toBeGreaterThan(0);

    seededQuizId = res.body.data[0].id;
  });

  it('GET /api/v1/quizzes?domain=gita filters quizzes accurately', async () => {
    const res = await request(app).get('/api/v1/quizzes?domain=gita');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    res.body.data.forEach((q: any) => {
      expect(q.domain).toBe('gita');
    });
  });

  it('GET /api/v1/quizzes/:id returns client quiz without leaking correctIndex or explanations', async () => {
    expect(seededQuizId).toBeTruthy();
    const res = await request(app).get(`/api/v1/quizzes/${seededQuizId}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(seededQuizId);
    expect(res.body.data.questions.length).toBeGreaterThan(0);

    // Verify answers and internal question difficulty are shielded from client
    res.body.data.questions.forEach((q: any) => {
      expect(q.correctIndex).toBeUndefined();
      expect(q.explanation).toBeUndefined();
      expect(q.difficulty).toBeUndefined();
      expect(Array.isArray(q.options)).toBe(true);
      expect(q.options.length).toBeGreaterThanOrEqual(2);
    });
  });

  it('POST /api/v1/quizzes/generate requires auth, assigns ownerId, and isolates private quizzes from other users', async () => {
    const unauthGen = await request(app).post('/api/v1/quizzes/generate').send({
      domain: 'chanakya',
      topic: 'Pragmatic Statecraft',
      difficulty: 'intermediate',
      questionCount: 3,
    });
    expect(unauthGen.status).toBe(401);

    const res = await request(app)
      .post('/api/v1/quizzes/generate')
      .set('Authorization', `Bearer ${seekerToken}`)
      .send({
        domain: 'chanakya',
        topic: 'Pragmatic Statecraft',
        difficulty: 'intermediate',
        questionCount: 3,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toContain('Dynamic Quiz');
    expect(res.body.data.domain).toBe('chanakya');
    expect(res.body.data.totalQuestions).toBeGreaterThanOrEqual(1);
    expect(res.body.data.isDynamic).toBe(true);
    expect(res.body.data.ownerId).toBe(seekerId);
    expect(res.body.data.isShared).toBe(false);
    expect(Array.isArray(res.body.data.localAnswerKey)).toBe(true);
    expect(res.body.data.localAnswerKey.length).toBe(res.body.data.totalQuestions);

    seekerDynamicQuizId = res.body.data.id;

    // Owner sees it under My Quizzes (domain=custom); User B must NEVER see it
    const userACustom = await request(app)
      .get('/api/v1/quizzes?domain=custom')
      .set('Authorization', `Bearer ${seekerToken}`);
    expect(userACustom.status).toBe(200);
    expect(userACustom.body.data.some((q: any) => q.id === seekerDynamicQuizId)).toBe(true);

    const userBCustom = await request(app)
      .get('/api/v1/quizzes?domain=custom')
      .set('Authorization', `Bearer ${seekerBToken}`);
    expect(userBCustom.status).toBe(200);
    expect(userBCustom.body.data.some((q: any) => q.id === seekerDynamicQuizId)).toBe(false);

    // Direct IDOR access to User A's private generated quiz must return 403 for User B
    const userBDirect = await request(app)
      .get(`/api/v1/quizzes/${seekerDynamicQuizId}`)
      .set('Authorization', `Bearer ${seekerBToken}`);
    expect(userBDirect.status).toBe(403);
  });

  it('POST /api/v1/quizzes/attempt scores answers accurately, supports 00:00 unanswered timeout (-1 / empty answers without 422), and prevents duplicate submissions', async () => {
    const quizRes = await request(app).get(`/api/v1/quizzes/${seededQuizId}`);
    const questions = quizRes.body.data.questions;

    // Submit all 0 indices
    const answers = questions.map((_: any, idx: number) => ({
      questionIndex: idx,
      selectedIndex: 0,
    }));

    const attemptRes = await request(app)
      .post('/api/v1/quizzes/attempt')
      .set('Authorization', `Bearer ${seekerToken}`)
      .send({
        quizId: seededQuizId,
        answers,
        timeSpentSeconds: 65,
        clientSubmissionId: 'dedup-test-1',
      });

    expect(attemptRes.status).toBe(200);
    expect(attemptRes.body.success).toBe(true);
    expect(attemptRes.body.data.totalQuestions).toBe(questions.length);
    expect(typeof attemptRes.body.data.score).toBe('number');
    expect(typeof attemptRes.body.data.percentage).toBe('number');
    expect(typeof attemptRes.body.data.passed).toBe('boolean');
    expect(attemptRes.body.data.answers.length).toBe(questions.length);
    expect(attemptRes.body.data.answers[0].explanation).toBeTruthy();
    seekerAttemptId = attemptRes.body.data.id;

    // Duplicate submission with same clientSubmissionId returns same attempt cleanly
    const dupRes = await request(app)
      .post('/api/v1/quizzes/attempt')
      .set('Authorization', `Bearer ${seekerToken}`)
      .send({
        quizId: seededQuizId,
        answers,
        timeSpentSeconds: 65,
        clientSubmissionId: 'dedup-test-1',
      });
    expect(dupRes.status).toBe(200);
    expect(dupRes.body.data.id).toBe(seekerAttemptId);

    // Timeout submission with zero answered questions ([]) and selectedIndex: -1 must return 200 (never 422!)
    const zeroAnswersTimeoutRes = await request(app)
      .post('/api/v1/quizzes/attempt')
      .set('Authorization', `Bearer ${seekerToken}`)
      .send({
        quizId: seededQuizId,
        answers: [],
        timeSpentSeconds: 120,
        submissionStatus: 'timed_out',
      });
    expect(zeroAnswersTimeoutRes.status).toBe(200);
    expect(zeroAnswersTimeoutRes.body.data.score).toBe(0);
    expect(zeroAnswersTimeoutRes.body.data.answers.every((a: any) => a.selectedIndex === -1)).toBe(
      true
    );

    const negOneAnswersRes = await request(app)
      .post('/api/v1/quizzes/attempt')
      .set('Authorization', `Bearer ${seekerToken}`)
      .send({
        quizId: seededQuizId,
        answers: questions.map((_: any, idx: number) => ({
          questionIndex: idx,
          selectedIndex: -1,
        })),
        timeSpentSeconds: 120,
        submissionStatus: 'timed_out',
      });
    expect(negOneAnswersRes.status).toBe(200);
    expect(negOneAnswersRes.body.data.score).toBe(0);
  });

  it('Enforces strict user isolation & IDOR protection on quiz sessions, attempts, and gamification', async () => {
    // 1. User A saves an in-progress quiz session; User B must not see it
    const now = Date.now();
    const saveRes = await request(app)
      .put('/api/v1/quizzes/sessions')
      .set('Authorization', `Bearer ${seekerToken}`)
      .send({
        quizId: seededQuizId,
        quizTopic: 'Quiz 1 – Gita Foundations',
        currentQuestionIdx: 2,
        selectedAnswers: { '0': 1, '1': 0 },
        startTimeMs: now,
        deadlineMs: now + 120000,
        remainingSeconds: 115,
      });
    expect(saveRes.status).toBe(200);

    const activeB = await request(app)
      .get('/api/v1/quizzes/sessions/active')
      .set('Authorization', `Bearer ${seekerBToken}`);
    expect(activeB.status).toBe(200);
    expect(activeB.body.data).toBeNull();

    const activeA = await request(app)
      .get('/api/v1/quizzes/sessions/active')
      .set('Authorization', `Bearer ${seekerToken}`);
    expect(activeA.status).toBe(200);
    expect(activeA.body.data.quizId).toBe(seededQuizId);
    expect(activeA.body.data.currentQuestionIdx).toBe(2);
    expect(activeA.body.data.selectedAnswers['0']).toBe(1);

    // 2. User B cannot access User A's attempt via IDOR
    const idorAttempt = await request(app)
      .get(`/api/v1/quizzes/attempts/${seekerAttemptId}`)
      .set('Authorization', `Bearer ${seekerBToken}`);
    expect(idorAttempt.status).toBe(403);

    // 3. Gamification rejects unauthenticated requests & ignores spoofed userId params
    const unauthGam = await request(app).get(`/api/v1/gamification/profile?userId=${seekerId}`);
    expect(unauthGam.status).toBe(401);

    const userBGam = await request(app)
      .get(`/api/v1/gamification/profile?userId=${seekerId}`)
      .set('Authorization', `Bearer ${seekerBToken}`);
    expect(userBGam.status).toBe(200);
    expect(userBGam.body.data.userId).toBe(seekerBId);
  });

  it('GET /api/v1/quizzes/attempts/me requires authentication and returns seeker history', async () => {
    const unauthRes = await request(app).get('/api/v1/quizzes/attempts/me');
    expect(unauthRes.status).toBe(401);

    const authRes = await request(app)
      .get('/api/v1/quizzes/attempts/me')
      .set('Authorization', `Bearer ${seekerToken}`);

    expect(authRes.status).toBe(200);
    expect(authRes.body.success).toBe(true);
    expect(Array.isArray(authRes.body.data)).toBe(true);
    expect(authRes.body.data.length).toBeGreaterThan(0);
    expect(authRes.body.data[0].userId).toBe(seekerId);
  });

  it('GET /api/v1/quizzes/stats/me returns user aggregate quiz performance stats', async () => {
    const res = await request(app)
      .get('/api/v1/quizzes/stats/me')
      .set('Authorization', `Bearer ${seekerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.totalAttempts).toBeGreaterThanOrEqual(1);
    expect(typeof res.body.data.averageScore).toBe('number');
    expect(typeof res.body.data.highestScore).toBe('number');
  });

  it('Canonical question bank has strictly 30 INTERMEDIATE quizzes, 150 unique questions (3 Easy, 1 Medium, 1 Hard), and scores partial timeout attempts accurately', async () => {
    expect(CANONICAL_SEED_QUIZZES.length).toBe(30);
    const gitaQuizzes = CANONICAL_SEED_QUIZZES.filter((q) => q.domain === 'gita');
    const chanakyaQuizzes = CANONICAL_SEED_QUIZZES.filter((q) => q.domain === 'chanakya');
    const upanishadsQuizzes = CANONICAL_SEED_QUIZZES.filter((q) => q.domain === 'upanishads');
    const ayurvedaQuizzes = CANONICAL_SEED_QUIZZES.filter((q) => q.domain === 'ayurveda');
    const mahabharataQuizzes = CANONICAL_SEED_QUIZZES.filter((q) => q.domain === 'mahabharata');
    const ramayanaQuizzes = CANONICAL_SEED_QUIZZES.filter((q) => q.domain === 'ramayana');
    expect(gitaQuizzes.length).toBe(5);
    expect(chanakyaQuizzes.length).toBe(5);
    expect(upanishadsQuizzes.length).toBe(5);
    expect(ayurvedaQuizzes.length).toBe(5);
    expect(mahabharataQuizzes.length).toBe(5);
    expect(ramayanaQuizzes.length).toBe(5);

    const seenIds = new Set<string>();
    const seenQuestions = new Set<string>();

    for (const quiz of CANONICAL_SEED_QUIZZES) {
      expect(quiz.difficulty).toBe('intermediate');
      expect(quiz.questions.length).toBe(5);
      expect(quiz.questions.map((q) => q.difficulty)).toEqual([
        'Easy',
        'Easy',
        'Easy',
        'Medium',
        'Hard',
      ]);
      for (const q of quiz.questions) {
        expect(q.id).toBeTruthy();
        expect(seenIds.has(q.id!)).toBe(false);
        seenIds.add(q.id!);

        const normText = q.questionText.trim().toLowerCase();
        expect(seenQuestions.has(normText)).toBe(false);
        seenQuestions.add(normText);

        expect(q.options.length).toBe(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(4);
      }
    }

    expect(seenIds.size).toBe(150);
    expect(seenQuestions.size).toBe(150);

    // Verify partial submission (timeout at 00:00 after 120s with unanswered questions counted as incorrect)
    const partialAttempt = await request(app)
      .post('/api/v1/quizzes/attempt')
      .set('Authorization', `Bearer ${seekerToken}`)
      .send({
        quizId: seededQuizId,
        answers: [{ questionIndex: 0, selectedIndex: 1 }],
        timeSpentSeconds: 120,
      });

    expect(partialAttempt.status).toBe(200);
    expect(partialAttempt.body.data.totalQuestions).toBe(5);
    expect(partialAttempt.body.data.timeSpentSeconds).toBe(120);
    expect(partialAttempt.body.data.answers[1].selectedIndex).toBe(-1);
    expect(partialAttempt.body.data.answers[1].isCorrect).toBe(false);
  }, 20000);
});
