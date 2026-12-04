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
  GamificationProfileModel,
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

  it('GET /api/v1/quizzes/stats/me returns strict user-isolated completion progress, and DELETE /sessions abandons without completing', async () => {
    // 1. User A stats include completed quiz IDs/titles; User B (who hasn't completed any quiz) sees 0/10 etc.
    const statsA = await request(app)
      .get('/api/v1/quizzes/stats/me')
      .set('Authorization', `Bearer ${seekerToken}`);

    expect(statsA.status).toBe(200);
    expect(statsA.body.success).toBe(true);
    expect(statsA.body.data.totalAttempts).toBeGreaterThanOrEqual(1);
    expect(statsA.body.data.completedQuizIds).toContain(seededQuizId);
    expect(Array.isArray(statsA.body.data.completedQuizTitles)).toBe(true);
    expect(statsA.body.data.completedQuizTitles.length).toBeGreaterThanOrEqual(1);

    // Passing ?userId=seekerId as User B must still return ONLY User B's 0 stats (never User A's)
    const statsB = await request(app)
      .get(`/api/v1/quizzes/stats/me?userId=${seekerId}`)
      .set('Authorization', `Bearer ${seekerBToken}`);

    expect(statsB.status).toBe(200);
    expect(statsB.body.data.totalAttempts).toBe(0);
    expect(statsB.body.data.completedQuizIds).toEqual([]);
    expect(statsB.body.data.completedQuizTitles).toEqual([]);
    expect(statsB.body.data.chocolateRewards).toBe(0);

    // 2. User B starts a session then exits/abandons it -> deleted without creating a completed attempt
    const now = Date.now();
    await request(app)
      .put('/api/v1/quizzes/sessions')
      .set('Authorization', `Bearer ${seekerBToken}`)
      .send({
        quizId: seededQuizId,
        quizTopic: 'Quiz 1 – Gita Foundations',
        currentQuestionIdx: 1,
        selectedAnswers: { '0': 1 },
        startTimeMs: now,
        deadlineMs: now + 120000,
        remainingSeconds: 118,
      })
      .expect(200);

    await request(app)
      .delete(`/api/v1/quizzes/sessions/${seededQuizId}`)
      .set('Authorization', `Bearer ${seekerBToken}`)
      .expect(200);

    const activeBAfterExit = await request(app)
      .get('/api/v1/quizzes/sessions/active')
      .set('Authorization', `Bearer ${seekerBToken}`);
    expect(activeBAfterExit.status).toBe(200);
    expect(activeBAfterExit.body.data).toBeNull();

    const statsBAfterExit = await request(app)
      .get('/api/v1/quizzes/stats/me')
      .set('Authorization', `Bearer ${seekerBToken}`);
    expect(statsBAfterExit.body.data.totalAttempts).toBe(0);
    expect(statsBAfterExit.body.data.completedQuizIds).toEqual([]);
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

  it('Supports 4 concurrent users taking, navigating, exiting, submitting, refreshing, and logging out independently without races or duplicate rewards', async () => {
    const concurrentEmails = [
      'concurrent.a@vedictest.com',
      'concurrent.b@vedictest.com',
      'concurrent.c@vedictest.com',
      'concurrent.d@vedictest.com',
    ];
    await UserModel.deleteMany({ email: { $in: concurrentEmails } });

    try {
      // 1. Authenticate 4 independent users simultaneously via quick-login
      const loginResponses = await Promise.all([
        request(app).post('/api/v1/auth/quick-login').send({
          fullName: 'Concurrent Student A',
          email: concurrentEmails[0],
        }),
        request(app).post('/api/v1/auth/quick-login').send({
          fullName: 'Concurrent Student B',
          email: concurrentEmails[1],
        }),
        request(app).post('/api/v1/auth/quick-login').send({
          fullName: 'Concurrent Student C',
          email: concurrentEmails[2],
        }),
        request(app).post('/api/v1/auth/quick-login').send({
          fullName: 'Concurrent Student D',
          email: concurrentEmails[3],
        }),
      ]);

      loginResponses.forEach((res, idx) => {
        expect(res.status).toBe(200);
        expect(res.body.data.user.email).toBe(concurrentEmails[idx]);
      });

      const users = loginResponses.map((res) => ({
        id: res.body.data.user.id as string,
        email: res.body.data.user.email as string,
        accessToken: res.body.data.tokens.accessToken as string,
        refreshToken: res.body.data.tokens.refreshToken as string,
      }));

      // Verify /auth/me resolves to each caller's own profile concurrently
      const meResponses = await Promise.all(
        users.map((u) =>
          request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${u.accessToken}`)
        )
      );
      meResponses.forEach((res, idx) => {
        expect(res.status).toBe(200);
        expect(res.body.data.user.id).toBe(users[idx].id);
        expect(res.body.data.user.email).toBe(users[idx].email);
      });

      // 2. Fetch 4 distinct canonical quizzes with answer keys from DB for scoring verification
      const quizDocs = await QuizModel.find({ isShared: { $ne: false } })
        .sort({ _id: 1 })
        .limit(4)
        .exec();
      expect(quizDocs.length).toBe(4);
      const quizIds = quizDocs.map((q) => q._id.toString());

      // 3. All 4 users start different quizzes simultaneously with distinct timers & initial answers
      const baseTime = Date.now();
      const sessionPayloads = users.map((u, idx) => ({
        user: u,
        quizId: quizIds[idx],
        quizTopic: quizDocs[idx].title,
        currentQuestionIdx: idx + 1,
        selectedAnswers: { '0': idx % 4 },
        startTimeMs: baseTime - idx * 5000,
        deadlineMs: baseTime + (120 - idx * 10) * 1000,
        remainingSeconds: 120 - idx * 10,
      }));

      const startSessionResponses = await Promise.all(
        sessionPayloads.map((p) =>
          request(app)
            .put('/api/v1/quizzes/sessions')
            .set('Authorization', `Bearer ${p.user.accessToken}`)
            .send({
              quizId: p.quizId,
              quizTopic: p.quizTopic,
              currentQuestionIdx: p.currentQuestionIdx,
              selectedAnswers: p.selectedAnswers,
              startTimeMs: p.startTimeMs,
              deadlineMs: p.deadlineMs,
              remainingSeconds: p.remainingSeconds,
            })
        )
      );
      startSessionResponses.forEach((res) => expect(res.status).toBe(200));

      // Verify independent active sessions concurrently
      const activeReads = await Promise.all(
        users.map((u) =>
          request(app)
            .get('/api/v1/quizzes/sessions/active')
            .set('Authorization', `Bearer ${u.accessToken}`)
        )
      );
      activeReads.forEach((res, idx) => {
        expect(res.status).toBe(200);
        expect(res.body.data.userId).toBe(users[idx].id);
        expect(res.body.data.quizId).toBe(quizIds[idx]);
        expect(res.body.data.currentQuestionIdx).toBe(idx + 1);
        expect(res.body.data.selectedAnswers['0']).toBe(idx % 4);
      });

      // 4. Users A-C navigate (Previous/Next + answer updates) while User D exits simultaneously
      const [navA, navB, navC, exitD] = await Promise.all([
        request(app)
          .put('/api/v1/quizzes/sessions')
          .set('Authorization', `Bearer ${users[0].accessToken}`)
          .send({
            quizId: quizIds[0],
            quizTopic: quizDocs[0].title,
            currentQuestionIdx: 0, // Navigated back via Previous
            selectedAnswers: { '0': 0, '1': 2 },
            startTimeMs: sessionPayloads[0].startTimeMs,
            deadlineMs: sessionPayloads[0].deadlineMs,
            remainingSeconds: 112,
          }),
        request(app)
          .put('/api/v1/quizzes/sessions')
          .set('Authorization', `Bearer ${users[1].accessToken}`)
          .send({
            quizId: quizIds[1],
            quizTopic: quizDocs[1].title,
            currentQuestionIdx: 3, // Navigated forward via Next
            selectedAnswers: { '0': 1, '2': 3 },
            startTimeMs: sessionPayloads[1].startTimeMs,
            deadlineMs: sessionPayloads[1].deadlineMs,
            remainingSeconds: 102,
          }),
        request(app)
          .put('/api/v1/quizzes/sessions')
          .set('Authorization', `Bearer ${users[2].accessToken}`)
          .send({
            quizId: quizIds[2],
            quizTopic: quizDocs[2].title,
            currentQuestionIdx: 1,
            selectedAnswers: { '0': 2, '1': 1 },
            startTimeMs: sessionPayloads[2].startTimeMs,
            deadlineMs: sessionPayloads[2].deadlineMs,
            remainingSeconds: 92,
          }),
        request(app)
          .delete(`/api/v1/quizzes/sessions/${quizIds[3]}`)
          .set('Authorization', `Bearer ${users[3].accessToken}`),
      ]);
      expect(navA.status).toBe(200);
      expect(navB.status).toBe(200);
      expect(navC.status).toBe(200);
      expect(exitD.status).toBe(200);

      const postExitActive = await Promise.all(
        users.map((u) =>
          request(app)
            .get('/api/v1/quizzes/sessions/active')
            .set('Authorization', `Bearer ${u.accessToken}`)
        )
      );
      expect(postExitActive[0].body.data.currentQuestionIdx).toBe(0);
      expect(postExitActive[1].body.data.currentQuestionIdx).toBe(3);
      expect(postExitActive[2].body.data.currentQuestionIdx).toBe(1);
      expect(postExitActive[3].body.data).toBeNull(); // User D exited cleanly

      // 5. Simultaneous quiz submissions + concurrent double-submit collision for User B + multi-quiz completion for User A
      const perfectAnswers = (idx: number) =>
        quizDocs[idx].questions.map((q, qIdx) => ({
          questionIndex: qIdx,
          selectedIndex: q.correctIndex,
        }));
      const partialAnswers = (idx: number) =>
        quizDocs[idx].questions.map((q, qIdx) => ({
          questionIndex: qIdx,
          selectedIndex: qIdx === 0 ? q.correctIndex : (q.correctIndex + 1) % 4,
        }));

      const userBSubId = `${users[1].id}-${quizIds[1]}-${sessionPayloads[1].startTimeMs}`;
      const [subA1, subA2, subB1, subB2Duplicate, subC] = await Promise.all([
        request(app)
          .post('/api/v1/quizzes/attempt')
          .set('Authorization', `Bearer ${users[0].accessToken}`)
          .send({
            quizId: quizIds[0],
            answers: perfectAnswers(0),
            timeSpentSeconds: 30,
            startTimeMs: sessionPayloads[0].startTimeMs,
            remainingSeconds: 90,
            clientSubmissionId: `${users[0].id}-${quizIds[0]}-1`,
          }),
        request(app)
          .post('/api/v1/quizzes/attempt')
          .set('Authorization', `Bearer ${users[0].accessToken}`)
          .send({
            quizId: quizIds[3],
            answers: perfectAnswers(3),
            timeSpentSeconds: 45,
            startTimeMs: baseTime,
            remainingSeconds: 75,
            clientSubmissionId: `${users[0].id}-${quizIds[3]}-1`,
          }),
        request(app)
          .post('/api/v1/quizzes/attempt')
          .set('Authorization', `Bearer ${users[1].accessToken}`)
          .send({
            quizId: quizIds[1],
            answers: perfectAnswers(1),
            timeSpentSeconds: 40,
            startTimeMs: sessionPayloads[1].startTimeMs,
            remainingSeconds: 80,
            clientSubmissionId: userBSubId,
          }),
        // Simultaneous duplicate submission with the exact same clientSubmissionId
        request(app)
          .post('/api/v1/quizzes/attempt')
          .set('Authorization', `Bearer ${users[1].accessToken}`)
          .send({
            quizId: quizIds[1],
            answers: perfectAnswers(1),
            timeSpentSeconds: 40,
            startTimeMs: sessionPayloads[1].startTimeMs,
            remainingSeconds: 80,
            clientSubmissionId: userBSubId,
          }),
        request(app)
          .post('/api/v1/quizzes/attempt')
          .set('Authorization', `Bearer ${users[2].accessToken}`)
          .send({
            quizId: quizIds[2],
            answers: partialAnswers(2),
            timeSpentSeconds: 50,
            startTimeMs: sessionPayloads[2].startTimeMs,
            remainingSeconds: 70,
            clientSubmissionId: `${users[2].id}-${quizIds[2]}-1`,
          }),
      ]);

      expect(subA1.status).toBe(200);
      expect(subA2.status).toBe(200);
      expect(subB1.status).toBe(200);
      expect(subB2Duplicate.status).toBe(200);
      expect(subC.status).toBe(200);

      // Simultaneous duplicate submission for User B must resolve to the exact same single attempt ID
      expect(subB2Duplicate.body.data.id).toBe(subB1.body.data.id);

      // Stale delayed PUT /sessions from User B with old startTimeMs must NOT resurrect submitted session
      const stalePutB = await request(app)
        .put('/api/v1/quizzes/sessions')
        .set('Authorization', `Bearer ${users[1].accessToken}`)
        .send({
          quizId: quizIds[1],
          quizTopic: quizDocs[1].title,
          currentQuestionIdx: 4,
          selectedAnswers: { '0': 0 },
          startTimeMs: sessionPayloads[1].startTimeMs,
          deadlineMs: sessionPayloads[1].deadlineMs,
          remainingSeconds: 78,
        });
      expect(stalePutB.status).toBe(200);
      const activeBAfterStalePut = await request(app)
        .get('/api/v1/quizzes/sessions/active')
        .set('Authorization', `Bearer ${users[1].accessToken}`);
      expect(activeBAfterStalePut.body.data).toBeNull();

      // 6. Verify per-user stats & history after simultaneous refresh (User A=2, User B=1, User C=1 partial/0 rewards, User D=0)
      const [statsAll, attemptsAll] = await Promise.all([
        Promise.all(
          users.map((u) =>
            request(app)
              .get('/api/v1/quizzes/stats/me')
              .set('Authorization', `Bearer ${u.accessToken}`)
          )
        ),
        Promise.all(
          users.map((u) =>
            request(app)
              .get('/api/v1/quizzes/attempts/me')
              .set('Authorization', `Bearer ${u.accessToken}`)
          )
        ),
      ]);

      // User A
      expect(statsAll[0].body.data.completedQuizIds.length).toBe(2);
      expect(statsAll[0].body.data.chocolateRewards).toBe(2);
      expect(attemptsAll[0].body.data.length).toBe(2);
      expect(attemptsAll[0].body.data.every((a: any) => a.userId === users[0].id)).toBe(true);

      // User B (only 1 attempt, 1 reward despite simultaneous double submission)
      expect(statsAll[1].body.data.totalAttempts).toBe(1);
      expect(statsAll[1].body.data.completedQuizIds).toEqual([quizIds[1]]);
      expect(statsAll[1].body.data.chocolateRewards).toBe(1);
      expect(attemptsAll[1].body.data.length).toBe(1);
      expect(attemptsAll[1].body.data[0].userId).toBe(users[1].id);

      // User C (1 attempt, partial score, 0 rewards)
      expect(statsAll[2].body.data.completedQuizIds).toEqual([quizIds[2]]);
      expect(statsAll[2].body.data.chocolateRewards).toBe(0);
      expect(attemptsAll[2].body.data.length).toBe(1);
      expect(attemptsAll[2].body.data[0].userId).toBe(users[2].id);

      // User D (abandoned exit -> 0 attempts, 0 completed, 0 rewards)
      expect(statsAll[3].body.data.totalAttempts).toBe(0);
      expect(statsAll[3].body.data.completedQuizIds).toEqual([]);
      expect(statsAll[3].body.data.chocolateRewards).toBe(0);
      expect(attemptsAll[3].body.data.length).toBe(0);

      // 7. User A logs out while Users B, C, D refresh & fetch stats concurrently — zero session mix-up
      const [logoutA, refreshB, refreshC, statsDAfterLogout] = await Promise.all([
        request(app)
          .post('/api/v1/auth/logout')
          .send({ refreshToken: users[0].refreshToken }),
        request(app)
          .post('/api/v1/auth/refresh')
          .send({ refreshToken: users[1].refreshToken }),
        request(app)
          .post('/api/v1/auth/refresh')
          .send({ refreshToken: users[2].refreshToken }),
        request(app)
          .get('/api/v1/quizzes/stats/me')
          .set('Authorization', `Bearer ${users[3].accessToken}`),
      ]);

      expect(logoutA.status).toBe(200);
      expect(refreshB.status).toBe(200);
      expect(refreshB.body.data.user.id).toBe(users[1].id);
      expect(refreshC.status).toBe(200);
      expect(refreshC.body.data.user.id).toBe(users[2].id);
      expect(statsDAfterLogout.status).toBe(200);
      expect(statsDAfterLogout.body.data.totalAttempts).toBe(0);

      // User A's invalidated refresh token can no longer refresh
      const refreshAAfterLogout = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: users[0].refreshToken });
      expect(refreshAAfterLogout.status).toBe(401);
    } finally {
      await QuizAttemptModel.deleteMany({
        userId: { $in: (await UserModel.find({ email: { $in: concurrentEmails } }).select('_id')).map((u) => u._id) },
      }).catch(() => {});
      await QuizSessionModel.deleteMany({
        userId: { $in: (await UserModel.find({ email: { $in: concurrentEmails } }).select('_id')).map((u) => u._id) },
      }).catch(() => {});
      await UserModel.deleteMany({ email: { $in: concurrentEmails } }).catch(() => {});
    }
  }, 30000);

  it('Enforces strict per-user Saga progress isolation and prevents duplicate completion or guess rewards under concurrent requests', async () => {
    await GamificationProfileModel.deleteMany({
      userId: { $in: [new mongoose.Types.ObjectId(seekerId), new mongoose.Types.ObjectId(seekerBId)] },
    }).catch(() => {});

    try {
      // Unauthenticated requests must be rejected
      const unauthComplete = await request(app)
        .post('/api/v1/gamification/saga/complete')
        .send({ category: 'ramayana', levelId: 1, coinsReward: 60 });
      expect(unauthComplete.status).toBe(401);

      const unauthGuess = await request(app)
        .post('/api/v1/gamification/saga/guess')
        .send({ category: 'ramayana', levelId: 1, coinsReward: 100 });
      expect(unauthGuess.status).toBe(401);

      // Simultaneous duplicate guess rewards for the same level on User A must award only once
      const [guess1, guess2] = await Promise.all([
        request(app)
          .post('/api/v1/gamification/saga/guess')
          .set('Authorization', `Bearer ${seekerToken}`)
          .send({ category: 'ramayana', levelId: 1, coinsReward: 100 }),
        request(app)
          .post('/api/v1/gamification/saga/guess')
          .set('Authorization', `Bearer ${seekerToken}`)
          .send({ category: 'ramayana', levelId: 1, coinsReward: 100 }),
      ]);
      expect(guess1.status).toBe(200);
      expect(guess2.status).toBe(200);
      expect([guess1.body.data.alreadyRewarded, guess2.body.data.alreadyRewarded].sort()).toEqual([
        false,
        true,
      ]);
      expect(guess1.body.data.rewardCoins + guess2.body.data.rewardCoins).toBe(100);

      // Simultaneous duplicate level completions for ramayana-1 on User A must award only once
      const [comp1, comp2] = await Promise.all([
        request(app)
          .post('/api/v1/gamification/saga/complete')
          .set('Authorization', `Bearer ${seekerToken}`)
          .send({ category: 'ramayana', levelId: 1, coinsReward: 40 }),
        request(app)
          .post('/api/v1/gamification/saga/complete')
          .set('Authorization', `Bearer ${seekerToken}`)
          .send({ category: 'ramayana', levelId: 1, coinsReward: 40 }),
      ]);
      expect(comp1.status).toBe(200);
      expect(comp2.status).toBe(200);
      expect([comp1.body.data.alreadyCompleted, comp2.body.data.alreadyCompleted].sort()).toEqual([
        false,
        true,
      ]);
      expect(comp1.body.data.rewardCoins + comp2.body.data.rewardCoins).toBe(40);

      // User A sees 100 (welcome) + 100 (guess) + 40 (completion) = 240 coins, unlocked ramayana=2, completed=['ramayana-1']
      const profileA = await request(app)
        .get('/api/v1/gamification/profile')
        .set('Authorization', `Bearer ${seekerToken}`);
      expect(profileA.status).toBe(200);
      expect(profileA.body.data.coins).toBe(240);
      expect(profileA.body.data.sagaProgress.completedLevels).toEqual(['ramayana-1']);
      expect(profileA.body.data.sagaProgress.guessedLevels).toEqual(['ramayana-1']);
      expect(profileA.body.data.sagaProgress.unlockedLevels.ramayana).toBe(20);

      // User B sees strictly isolated clean state (even with spoofed ?userId=seekerId query param)
      const profileB = await request(app)
        .get(`/api/v1/gamification/profile?userId=${seekerId}`)
        .set('Authorization', `Bearer ${seekerBToken}`);
      expect(profileB.status).toBe(200);
      expect(profileB.body.data.userId).toBe(seekerBId);
      expect(profileB.body.data.coins).toBe(100);
      expect(profileB.body.data.sagaProgress.completedLevels).toEqual([]);
      expect(profileB.body.data.sagaProgress.guessedLevels).toEqual([]);
      expect(profileB.body.data.sagaProgress.unlockedLevels.ramayana).toBe(20);
    } finally {
      await GamificationProfileModel.deleteMany({
        userId: { $in: [new mongoose.Types.ObjectId(seekerId), new mongoose.Types.ObjectId(seekerBId)] },
      }).catch(() => {});
    }
  }, 20000);
});
