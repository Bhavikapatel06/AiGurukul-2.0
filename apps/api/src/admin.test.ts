import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import { loadApiConfig } from '@ai-gurukul/config';
import { createLogger } from '@ai-gurukul/logging';
import {
  AdminLogModel,
  AdminUserModel,
  ConversationModel,
  FeedbackModel,
  MessageModel,
  SessionModel,
  UserActivityModel,
  UserModel,
  WisdomHistoryModel,
} from '@ai-gurukul/database';

describe('Admin Authorization, Name+Email Login, Activity & Feedback Integration Tests', () => {
  const TEST_DB_URI =
    process.env.TEST_MONGODB_URI ||
    process.env.MONGODB_URI ||
    'mongodb://localhost:27017/aigurukul_admin_test';

  const config = loadApiConfig({
    NODE_ENV: 'test',
    PORT: 5997,
    MONGODB_URI: TEST_DB_URI,
    MONGODB_DB_NAME: 'ai_gurukul_test',
    ADMIN_EMAILS: 'admin-test-suite@vedictest.com',
    JWT_ACCESS_SECRET: 'test_jwt_access_secret_32_characters_long!',
    JWT_REFRESH_SECRET: 'test_jwt_refresh_secret_32_characters_long!',
    COOKIE_SECRET: 'test_cookie_secret_32_characters_long!',
  });

  const logger = createLogger({ name: 'test-admin-api', level: 'silent' });
  let app: ReturnType<typeof createApp>;

  const testLearnerEmail = 'seeker-test-admin-suite@vedictest.com';
  const testPasswordProtectedEmail = 'protected-pw-user@vedictest.com';
  const testFreshActivityEmail = 'fresh-activity-student@vedictest.com';
  const testAdminEmail = 'admin-test-suite@vedictest.com';
  let learnerToken = '';
  let learnerId = '';
  let adminToken = '';
  let adminId = '';
  let createdFeedbackId = '';

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(TEST_DB_URI, { dbName: 'ai_gurukul_test' });
    }
    await Promise.all([
      UserModel.deleteMany({
        email: {
          $in: [
            testLearnerEmail,
            testPasswordProtectedEmail,
            testFreshActivityEmail,
            testAdminEmail,
            'new-admin-test@vedictest.com',
          ],
        },
      }),
      AdminUserModel.deleteMany({}),
      UserActivityModel.deleteMany({
        userEmail: {
          $in: [testLearnerEmail, testPasswordProtectedEmail, testFreshActivityEmail, testAdminEmail],
        },
      }),
      FeedbackModel.deleteMany({ userEmail: testLearnerEmail }),
      AdminLogModel.deleteMany({ adminEmail: testAdminEmail }),
      WisdomHistoryModel.deleteMany({ userEmail: testLearnerEmail }),
    ]);

    app = createApp({ config, logger });
  });

  afterAll(async () => {
    await Promise.all([
      UserModel.deleteMany({
        email: {
          $in: [
            testLearnerEmail,
            testPasswordProtectedEmail,
            testFreshActivityEmail,
            testAdminEmail,
            'new-admin-test@vedictest.com',
          ],
        },
      }),
      AdminUserModel.deleteMany({}),
      SessionModel.deleteMany({
        userId: {
          $in: [learnerId, adminId].filter((id) => mongoose.Types.ObjectId.isValid(id)),
        },
      }),
      UserActivityModel.deleteMany({
        userEmail: {
          $in: [testLearnerEmail, testPasswordProtectedEmail, testFreshActivityEmail, testAdminEmail],
        },
      }),
      FeedbackModel.deleteMany({ userEmail: testLearnerEmail }),
      AdminLogModel.deleteMany({ adminEmail: testAdminEmail }),
      ConversationModel.deleteMany({ userId: learnerId }),
      MessageModel.deleteMany({}),
      WisdomHistoryModel.deleteMany({ userEmail: testLearnerEmail }),
    ]);
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });

  it('POST /api/v1/auth/quick-login creates a learner and updates displayName on repeat login', async () => {
    const res1 = await request(app).post('/api/v1/auth/quick-login').send({
      fullName: 'Initial Learner',
      email: testLearnerEmail,
    });

    expect(res1.status).toBe(200);
    expect(res1.body.success).toBe(true);
    expect(res1.body.data.user.role).toBe('learner');
    expect(res1.body.data.user.displayName).toBe('Initial Learner');
    learnerToken = res1.body.data.tokens.accessToken;
    learnerId = res1.body.data.user.id;

    const res2 = await request(app).post('/api/v1/auth/quick-login').send({
      fullName: 'Updated Learner',
      email: testLearnerEmail,
    });

    expect(res2.status).toBe(200);
    expect(res2.body.data.user.displayName).toBe('Updated Learner');
    expect(res2.body.data.user.loginCount).toBeGreaterThanOrEqual(2);
    learnerToken = res2.body.data.tokens.accessToken;
  }, 20000);

  it('POST /api/v1/auth/quick-login authenticates authorized admin emails and logs admin_login', async () => {
    const res = await request(app).post('/api/v1/auth/quick-login').send({
      fullName: 'Authorized Admin',
      email: testAdminEmail,
    });

    expect(res.status).toBe(200);
    expect(res.body.data.user.role).toBe('admin');
    adminToken = res.body.data.tokens.accessToken;
    adminId = res.body.data.user.id;

    const logEntry = await AdminLogModel.findOne({
      adminEmail: testAdminEmail,
      action: 'admin_login',
    });
    expect(logEntry).toBeTruthy();
  }, 20000);

  it('Blocks unauthenticated and non-admin access to all /api/v1/admin routes', async () => {
    const unauth = await request(app).get('/api/v1/admin/overview');
    expect(unauth.status).toBe(401);

    const nonAdmin = await request(app)
      .get('/api/v1/admin/overview')
      .set('Authorization', `Bearer ${learnerToken}`);
    expect(nonAdmin.status).toBe(403);

    const roleEscalation = await request(app)
      .patch(`/api/v1/admin/users/${learnerId}/role`)
      .set('Authorization', `Bearer ${learnerToken}`)
      .send({ role: 'admin' });
    expect(roleEscalation.status).toBe(403);
  });

  it('Records deduplicated activity events & user feedback, and exposes analytics to admin', async () => {
    const act1 = await request(app)
      .post('/api/v1/activity')
      .set('Authorization', `Bearer ${learnerToken}`)
      .send({
        eventType: 'scripture_read',
        feature: 'library',
        path: '/concepts',
        entityId: 'gita:ch2',
        entityTitle: 'Sankhya Yoga',
        durationSeconds: 45,
      });
    expect(act1.status).toBe(201);

    // Immediate duplicate should deduplicate cleanly
    const actDup = await request(app)
      .post('/api/v1/activity')
      .set('Authorization', `Bearer ${learnerToken}`)
      .send({
        eventType: 'scripture_read',
        feature: 'library',
        path: '/concepts',
        entityId: 'gita:ch2',
        entityTitle: 'Sankhya Yoga',
      });
    expect(actDup.status).toBe(200);
    expect(actDup.body.data.deduplicated).toBe(true);

    const fbRes = await request(app)
      .post('/api/v1/feedback')
      .set('Authorization', `Bearer ${learnerToken}`)
      .send({
        category: 'feature',
        rating: 5,
        subject: 'Great Scripture Mode',
        message: 'Loved reading Bhagavad Gita Chapter 2 with instant tracking.',
        pagePath: '/concepts',
      });
    expect(fbRes.status).toBe(201);
    createdFeedbackId = fbRes.body.data.feedback.id;

    const overviewRes = await request(app)
      .get('/api/v1/admin/overview?days=7')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(overviewRes.status).toBe(200);
    expect(overviewRes.body.data.kpis.totalUsers).toBeGreaterThanOrEqual(2);

    const updateFb = await request(app)
      .patch(`/api/v1/admin/feedback/${createdFeedbackId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'resolved', adminNotes: 'Thank you for your feedback.' });
    expect(updateFb.status).toBe(200);
    expect(updateFb.body.data.feedback.status).toBe('resolved');
  }, 20000);

  it('Prevents self-demotion, unauthorized admin promotion, and enforces disabled status', async () => {
    const selfRole = await request(app)
      .patch(`/api/v1/admin/users/${adminId}/role`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'learner' });
    expect(selfRole.status).toBe(403);

    const promoteNonAllowed = await request(app)
      .patch(`/api/v1/admin/users/${learnerId}/role`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'admin' });
    expect(promoteNonAllowed.status).toBe(403);

    const disableLearner = await request(app)
      .patch(`/api/v1/admin/users/${learnerId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'disabled' });
    expect(disableLearner.status).toBe(200);
    expect(disableLearner.body.data.user.status).toBe('disabled');

    const blockedLogin = await request(app).post('/api/v1/auth/quick-login').send({
      fullName: 'Updated Learner',
      email: testLearnerEmail,
    });
    expect(blockedLogin.status).toBe(403);
  }, 20000);

  it(
    'Allows adding and removing admins in admin_users table and stores wisdom_history',
    async () => {
      const addAdminRes = await request(app)
        .post('/api/v1/admin/admins')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ email: 'new-admin-test@vedictest.com', fullName: 'New Vedic Admin' });
      expect(addAdminRes.status).toBe(201);
      const createdAdminId = addAdminRes.body.data.admin.id;

      const listRes = await request(app)
        .get('/api/v1/admin/admins')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(listRes.status).toBe(200);
      expect(listRes.body.data.items.some((a: any) => a.email === 'new-admin-test@vedictest.com')).toBe(
        true
      );

      const delRes = await request(app)
        .delete(`/api/v1/admin/admins/${createdAdminId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(delRes.status).toBe(200);
      expect(delRes.body.data.removedEmail).toBe('new-admin-test@vedictest.com');

      // Store wisdom Q&A exchange into wisdom_history via Wisdom API
      const convRes = await request(app)
        .post('/api/v1/wisdom/conversations')
        .set('Authorization', `Bearer ${learnerToken}`)
        .send({ persona: 'krishna', title: 'Karma Yoga Test' });
      expect(convRes.status).toBe(201);
      const convId = convRes.body.data.id;

      const msgRes = await request(app)
        .post(`/api/v1/wisdom/conversations/${convId}/messages`)
        .set('Authorization', `Bearer ${learnerToken}`)
        .send({ content: 'What is Nishkama Karma?' });
      expect(msgRes.status).toBe(201);

      const mentorAnalytics = await request(app)
        .get('/api/v1/admin/analytics/mentors')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(mentorAnalytics.status).toBe(200);
      expect(mentorAnalytics.body.data.summary.totalWisdomHistory).toBeGreaterThanOrEqual(1);
      expect(
        mentorAnalytics.body.data.wisdomHistory.some(
          (h: any) => h.question === 'What is Nishkama Karma?'
        )
      ).toBe(true);
    },
    20000
  );

  it('Handles /auth/me, /auth/refresh, password-account quick-login protection, and empty GET /api/v1/activity cleanly', async () => {
    // 1. Unauthenticated /auth/me & empty /auth/refresh return 401 (never 500)
    const unauthMe = await request(app).get('/api/v1/auth/me');
    expect(unauthMe.status).toBe(401);

    const emptyRefresh = await request(app).post('/api/v1/auth/refresh').send({});
    expect(emptyRefresh.status).toBe(401);

    // 2. Password-protected user cannot be impersonated via passwordless quick-login
    const regRes = await request(app).post('/api/v1/auth/register').send({
      email: testPasswordProtectedEmail,
      password: 'SacredPassword123!',
      displayName: 'Protected User',
    });
    expect(regRes.status).toBe(201);
    const regRefreshToken = regRes.body.data.tokens.refreshToken;
    const regAccessToken = regRes.body.data.tokens.accessToken;

    const impersonateAttempt = await request(app).post('/api/v1/auth/quick-login').send({
      fullName: 'Attacker',
      email: testPasswordProtectedEmail,
    });
    expect(impersonateAttempt.status).toBe(401);

    // 3. Valid /auth/me and /auth/refresh return 200 and rotated tokens
    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${regAccessToken}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe(testPasswordProtectedEmail);

    const refreshRes = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: regRefreshToken });
    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.data.tokens.accessToken).toBeTruthy();

    // 4. Registered user with zero activity gets 200 OK empty list on GET /api/v1/activity
    const unauthAct = await request(app).get('/api/v1/activity');
    expect(unauthAct.status).toBe(401);

    const emptyAct = await request(app)
      .get('/api/v1/activity')
      .set('Authorization', `Bearer ${regAccessToken}`);
    expect(emptyAct.status).toBe(200);
    expect(emptyAct.body.data.items).toEqual([]);
    expect(emptyAct.body.data.total).toBe(0);

    // 5. Quick login for a brand-new student returns 200 and user-isolated activity list
    const qlRes = await request(app).post('/api/v1/auth/quick-login').send({
      fullName: 'Fresh Student',
      email: testFreshActivityEmail,
    });
    expect(qlRes.status).toBe(200);
    const qlToken = qlRes.body.data.tokens.accessToken;
    const qlUserId = qlRes.body.data.user.id;

    const studentAct = await request(app)
      .get('/api/v1/activity')
      .set('Authorization', `Bearer ${qlToken}`);
    expect(studentAct.status).toBe(200);
    expect(Array.isArray(studentAct.body.data.items)).toBe(true);
    studentAct.body.data.items.forEach((item: any) => {
      expect(item.userId).toBe(qlUserId);
    });
  }, 20000);
});
