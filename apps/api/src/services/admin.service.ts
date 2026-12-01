import mongoose, { Types } from 'mongoose';
import { ApiConfig } from '@ai-gurukul/config';
import {
  AdminLogModel,
  AyurvedaProfileModel,
  ConversationModel,
  DocumentModel,
  FeedbackModel,
  GamificationProfileModel,
  KnowledgeEdgeModel,
  KnowledgeNodeModel,
  ManuscriptModel,
  MessageModel,
  QuizAttemptModel,
  QuizModel,
  SessionModel,
  UserActivityModel,
  UserModel,
  WisdomHistoryModel,
  WisdomVerseModel,
} from '@ai-gurukul/database';
import {
  BadRequestError,
  FeedbackStatus,
  ForbiddenError,
  NotFoundError,
  UserAccountStatus,
  UserRole,
} from '@ai-gurukul/types';
import {
  AdminLogRepository,
  AdminUserRepository,
  FeedbackRepository,
  SessionRepository,
  UserRepository,
} from '../repositories/index.js';

export interface AdminActor {
  id: string;
  email: string;
  displayName: string;
  ipAddress?: string;
  userAgent?: string;
}

export class AdminService {
  private readonly userRepo: UserRepository;
  private readonly sessionRepo: SessionRepository;
  private readonly feedbackRepo: FeedbackRepository;
  private readonly adminLogRepo: AdminLogRepository;
  private readonly adminUserRepo: AdminUserRepository;
  private readonly config: ApiConfig;

  constructor(
    userRepo: UserRepository,
    sessionRepo: SessionRepository,
    feedbackRepo: FeedbackRepository,
    adminLogRepo: AdminLogRepository,
    config: ApiConfig,
    adminUserRepo?: AdminUserRepository
  ) {
    this.userRepo = userRepo;
    this.sessionRepo = sessionRepo;
    this.feedbackRepo = feedbackRepo;
    this.adminLogRepo = adminLogRepo;
    this.config = config;
    this.adminUserRepo = adminUserRepo || new AdminUserRepository();
  }

  private getStartOfToday(): Date {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  private getDateWindowStart(days: number): Date {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1));
    d.setHours(0, 0, 0, 0);
    return d;
  }

  private buildZeroFilledDateSeries(
    days: number,
    countsMap: Map<string, Record<string, number>>,
    keys: string[]
  ) {
    const result: Array<Record<string, string | number>> = [];
    const cursor = this.getDateWindowStart(days);
    for (let i = 0; i < days; i++) {
      const dateStr = cursor.toISOString().slice(0, 10);
      const entry: Record<string, string | number> = { date: dateStr };
      const existing = countsMap.get(dateStr) || {};
      for (const k of keys) {
        entry[k] = existing[k] ?? 0;
      }
      result.push(entry);
      cursor.setDate(cursor.getDate() + 1);
    }
    return result;
  }

  public async getOverview(days = 14) {
    const safeDays = Math.min(90, Math.max(7, days));
    const startOfToday = this.getStartOfToday();
    const windowStart = this.getDateWindowStart(safeDays);
    const now = new Date();

    const [
      totalUsers,
      activeUsersCount,
      disabledUsersCount,
      adminUsersCount,
      newUsersToday,
      activeSessionsCount,
      loginsToday,
      totalActivities,
      openFeedbackCount,
      totalFeedbackCount,
      totalAdminLogs,
      activeUsersTodayIds,
      featureBreakdown,
      deviceBreakdown,
      dailySignups,
      dailyActivities,
      recentActivities,
      avgDurationAgg,
    ] = await Promise.all([
      UserModel.countDocuments({}),
      UserModel.countDocuments({ status: 'active' }),
      UserModel.countDocuments({ status: 'disabled' }),
      UserModel.countDocuments({ role: 'admin' }),
      UserModel.countDocuments({ createdAt: { $gte: startOfToday } }),
      SessionModel.countDocuments({ isValid: true, expiresAt: { $gt: now } }),
      SessionModel.countDocuments({ createdAt: { $gte: startOfToday } }),
      UserActivityModel.countDocuments({}),
      FeedbackModel.countDocuments({ status: { $in: ['open', 'in_review'] } }),
      FeedbackModel.countDocuments({}),
      AdminLogModel.countDocuments({}),
      UserActivityModel.distinct('userId', {
        timestamp: { $gte: startOfToday },
        userId: { $ne: null },
      }),
      UserActivityModel.aggregate([
        { $group: { _id: '$feature', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      UserActivityModel.aggregate([
        { $group: { _id: '$deviceType', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      UserModel.aggregate([
        { $match: { createdAt: { $gte: windowStart } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            signups: { $sum: 1 },
          },
        },
      ]),
      UserActivityModel.aggregate([
        { $match: { timestamp: { $gte: windowStart } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
            activities: { $sum: 1 },
          },
        },
      ]),
      UserActivityModel.find({}).sort({ timestamp: -1 }).limit(15).exec(),
      SessionModel.aggregate([
        { $match: { durationSeconds: { $gt: 0 } } },
        { $group: { _id: null, avgDuration: { $avg: '$durationSeconds' } } },
      ]),
    ]);

    const seriesMap = new Map<string, Record<string, number>>();
    for (const row of dailySignups) {
      seriesMap.set(row._id, { ...(seriesMap.get(row._id) || {}), signups: row.signups });
    }
    for (const row of dailyActivities) {
      seriesMap.set(row._id, { ...(seriesMap.get(row._id) || {}), activities: row.activities });
    }

    return {
      kpis: {
        totalUsers,
        activeUsers: activeUsersCount,
        disabledUsers: disabledUsersCount,
        adminUsers: adminUsersCount,
        activeUsersToday: activeUsersTodayIds.length,
        newUsersToday,
        activeSessions: activeSessionsCount,
        loginsToday,
        totalActivities,
        openFeedback: openFeedbackCount,
        totalFeedback: totalFeedbackCount,
        totalAdminLogs,
        avgSessionDurationSeconds: Math.round(avgDurationAgg[0]?.avgDuration || 0),
      },
      featureUsage: featureBreakdown.map((item) => ({
        feature: item._id || 'general',
        count: item.count,
      })),
      deviceBreakdown: deviceBreakdown.map((item) => ({
        device: item._id || 'unknown',
        count: item.count,
      })),
      dailyTrend: this.buildZeroFilledDateSeries(safeDays, seriesMap, ['signups', 'activities']),
      recentActivities: recentActivities.map((item) => item.toDTO()),
    };
  }

  public async listUsers(params: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    status?: string;
  }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 20));
    const filter: Record<string, unknown> = {};

    if (params.search && params.search.trim()) {
      const escaped = params.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ displayName: regex }, { email: regex }];
    }
    if (params.role && ['learner', 'scholar', 'admin'].includes(params.role)) {
      filter.role = params.role;
    }
    if (params.status && ['active', 'disabled'].includes(params.status)) {
      filter.status = params.status;
    }

    const result = await this.userRepo.paginate(
      filter,
      { page, limit },
      undefined,
      { lastLogin: -1, createdAt: -1 }
    );

    const userIds = result.items.map((u) => u._id);
    const activityCounts =
      userIds.length > 0
        ? await UserActivityModel.aggregate([
            { $match: { userId: { $in: userIds } } },
            { $group: { _id: '$userId', count: { $sum: 1 } } },
          ])
        : [];
    const activityCountMap = new Map<string, number>(
      activityCounts.map((row) => [String(row._id), row.count])
    );

    const [totalCount, activeCount, adminCount, disabledCount] = await Promise.all([
      UserModel.countDocuments({}),
      UserModel.countDocuments({ status: 'active' }),
      UserModel.countDocuments({ role: 'admin' }),
      UserModel.countDocuments({ status: 'disabled' }),
    ]);

    return {
      items: result.items.map((u) => ({
        ...u.toDTO(),
        activityCount: activityCountMap.get(u._id.toString()) || 0,
      })),
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
      summary: {
        total: totalCount,
        active: activeCount,
        admins: adminCount,
        disabled: disabledCount,
      },
    };
  }

  public async updateUserRole(targetUserId: string, role: UserRole, actor: AdminActor) {
    if (!Types.ObjectId.isValid(targetUserId)) {
      throw new BadRequestError('Invalid user ID format');
    }
    if (targetUserId === actor.id) {
      throw new ForbiddenError('Admins cannot modify their own role');
    }

    const target = await this.userRepo.findById(targetUserId);
    if (!target) {
      throw new NotFoundError('User not found');
    }

    const allowedAdmins = await this.adminUserRepo.getAuthorizedEmails(this.config.ADMIN_EMAILS);
    if (
      role === 'admin' &&
      allowedAdmins.length > 0 &&
      !allowedAdmins.includes(target.email.toLowerCase().trim())
    ) {
      throw new ForbiddenError(
        'Admin role is strictly restricted to the authorized admin_users collection'
      );
    }

    const previousRole = target.role;
    const updated = await this.userRepo.updateById(targetUserId, { $set: { role } });
    if (!updated) {
      throw new NotFoundError('User not found');
    }

    await this.adminLogRepo.recordLog({
      adminId: actor.id,
      adminEmail: actor.email,
      adminName: actor.displayName,
      action: 'role_updated',
      targetType: 'user',
      targetId: targetUserId,
      targetEmail: updated.email,
      details: { previousRole, newRole: role },
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    });

    return updated.toDTO();
  }

  public async updateUserStatus(
    targetUserId: string,
    status: UserAccountStatus,
    actor: AdminActor
  ) {
    if (!Types.ObjectId.isValid(targetUserId)) {
      throw new BadRequestError('Invalid user ID format');
    }
    if (targetUserId === actor.id && status === 'disabled') {
      throw new ForbiddenError('Admins cannot disable their own account');
    }

    const target = await this.userRepo.findById(targetUserId);
    if (!target) {
      throw new NotFoundError('User not found');
    }

    const previousStatus = target.status || 'active';
    const updated = await this.userRepo.updateStatus(targetUserId, status);
    if (!updated) {
      throw new NotFoundError('User not found');
    }

    if (status === 'disabled') {
      await this.sessionRepo.invalidateAllUserSessions(targetUserId);
    }

    await this.adminLogRepo.recordLog({
      adminId: actor.id,
      adminEmail: actor.email,
      adminName: actor.displayName,
      action: 'user_status_updated',
      targetType: 'user',
      targetId: targetUserId,
      targetEmail: updated.email,
      details: { previousStatus, newStatus: status },
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    });

    return updated.toDTO();
  }

  public async listActivities(params: {
    page?: number;
    limit?: number;
    feature?: string;
    eventType?: string;
    search?: string;
    from?: string;
    to?: string;
  }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 25));
    const filter: Record<string, unknown> = {};

    if (params.feature && params.feature !== 'all') {
      filter.feature = params.feature;
    }
    if (params.eventType && params.eventType !== 'all') {
      filter.eventType = params.eventType;
    }
    if (params.search && params.search.trim()) {
      const escaped = params.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [
        { userEmail: regex },
        { userName: regex },
        { path: regex },
        { entityTitle: regex },
      ];
    }
    if (params.from || params.to) {
      const range: Record<string, Date> = {};
      if (params.from && !Number.isNaN(Date.parse(params.from))) {
        range.$gte = new Date(params.from);
      }
      if (params.to && !Number.isNaN(Date.parse(params.to))) {
        const end = new Date(params.to);
        end.setHours(23, 59, 59, 999);
        range.$lte = end;
      }
      if (Object.keys(range).length > 0) {
        filter.timestamp = range;
      }
    }

    const total = await UserActivityModel.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const docs = await UserActivityModel.find(filter)
      .sort({ timestamp: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .exec();

    const [recentSessions, eventCounts] = await Promise.all([
      SessionModel.find({ isValid: true, expiresAt: { $gt: new Date() } })
        .sort({ updatedAt: -1 })
        .limit(10)
        .populate('userId', 'displayName email role')
        .exec(),
      UserActivityModel.aggregate([
        { $group: { _id: '$eventType', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    return {
      items: docs.map((d) => d.toDTO()),
      total,
      page,
      limit,
      totalPages,
      eventCounts: eventCounts.map((e) => ({ eventType: e._id, count: e.count })),
      activeSessions: recentSessions.map((s) => {
        const userObj = s.userId as unknown as {
          _id?: Types.ObjectId;
          displayName?: string;
          email?: string;
          role?: string;
        } | null;
        return {
          ...s.toDTO(),
          userName: userObj?.displayName || null,
          userEmail: userObj?.email || null,
          userRole: userObj?.role || null,
        };
      }),
    };
  }

  public async getScriptureAnalytics(days = 14) {
    const safeDays = Math.min(90, Math.max(7, days));
    const windowStart = this.getDateWindowStart(safeDays);

    const [
      totalVerses,
      totalDocuments,
      scriptureReadsTotal,
      libraryViewsTotal,
      topScriptures,
      versesByDomain,
      dailyReads,
      avgDurationAgg,
    ] = await Promise.all([
      WisdomVerseModel.countDocuments({}),
      DocumentModel.countDocuments({}),
      UserActivityModel.countDocuments({ eventType: 'scripture_read' }),
      UserActivityModel.countDocuments({ feature: 'library' }),
      UserActivityModel.aggregate([
        { $match: { feature: 'library', entityTitle: { $ne: null } } },
        {
          $group: {
            _id: '$entityTitle',
            views: { $sum: 1 },
            avgDuration: { $avg: '$durationSeconds' },
            lastViewed: { $max: '$timestamp' },
          },
        },
        { $sort: { views: -1 } },
        { $limit: 10 },
      ]),
      WisdomVerseModel.aggregate([
        { $group: { _id: '$domain', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      UserActivityModel.aggregate([
        { $match: { feature: 'library', timestamp: { $gte: windowStart } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
            reads: { $sum: 1 },
          },
        },
      ]),
      UserActivityModel.aggregate([
        { $match: { feature: 'library', durationSeconds: { $gt: 0 } } },
        { $group: { _id: null, avgDuration: { $avg: '$durationSeconds' } } },
      ]),
    ]);

    const seriesMap = new Map<string, Record<string, number>>();
    for (const row of dailyReads) {
      seriesMap.set(row._id, { reads: row.reads });
    }

    return {
      summary: {
        totalVerses,
        totalDocuments,
        scriptureReadsTotal,
        libraryEventsTotal: libraryViewsTotal,
        avgReadDurationSeconds: Math.round(avgDurationAgg[0]?.avgDuration || 0),
      },
      topScriptures: topScriptures.map((s) => ({
        title: s._id || 'Untitled',
        views: s.views,
        avgDurationSeconds: Math.round(s.avgDuration || 0),
        lastViewed: s.lastViewed,
      })),
      versesByDomain: versesByDomain.map((d) => ({
        domain: d._id,
        count: d.count,
      })),
      dailyTrend: this.buildZeroFilledDateSeries(safeDays, seriesMap, ['reads']),
    };
  }

  public async getMentorAnalytics(days = 14, search?: string) {
    const safeDays = Math.min(90, Math.max(7, days));
    const windowStart = this.getDateWindowStart(safeDays);

    const historyFilter: Record<string, unknown> = {};
    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      historyFilter.$or = [
        { userName: regex },
        { userEmail: regex },
        { persona: regex },
        { question: regex },
      ];
    }

    const [
      totalConversations,
      totalMessages,
      mentorEvents,
      byPersona,
      activityByPersona,
      recentConversations,
      dailyChats,
      totalWisdomHistory,
      wisdomHistoryDocs,
    ] = await Promise.all([
      ConversationModel.countDocuments({}),
      MessageModel.countDocuments({}),
      UserActivityModel.countDocuments({ feature: 'mentor' }),
      ConversationModel.aggregate([
        {
          $group: {
            _id: '$persona',
            conversations: { $sum: 1 },
            messages: { $sum: '$messageCount' },
          },
        },
        { $sort: { conversations: -1 } },
      ]),
      UserActivityModel.aggregate([
        { $match: { feature: 'mentor', 'metadata.persona': { $exists: true } } },
        { $group: { _id: '$metadata.persona', events: { $sum: 1 } } },
      ]),
      ConversationModel.find({})
        .sort({ lastMessageAt: -1 })
        .limit(10)
        .populate('userId', 'displayName email')
        .exec(),
      UserActivityModel.aggregate([
        { $match: { feature: 'mentor', timestamp: { $gte: windowStart } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
            interactions: { $sum: 1 },
          },
        },
      ]),
      WisdomHistoryModel.countDocuments(historyFilter),
      WisdomHistoryModel.find(historyFilter).sort({ createdAt: -1 }).limit(30).exec(),
    ]);

    const activityMap = new Map(activityByPersona.map((a) => [String(a._id), a.events]));
    const seriesMap = new Map<string, Record<string, number>>();
    for (const row of dailyChats) {
      seriesMap.set(row._id, { interactions: row.interactions });
    }

    return {
      summary: {
        totalConversations,
        totalMessages,
        mentorInteractions: mentorEvents,
        totalWisdomHistory,
      },
      personaBreakdown: byPersona.map((p) => ({
        persona: p._id,
        conversations: p.conversations,
        messages: p.messages,
        trackedEvents: activityMap.get(String(p._id)) || 0,
      })),
      recentConversations: recentConversations.map((c) => {
        const u = c.userId as unknown as { displayName?: string; email?: string } | null;
        return {
          id: c._id.toString(),
          persona: c.persona,
          title: c.title,
          messageCount: c.messageCount,
          lastMessageAt: c.lastMessageAt,
          userName: u?.displayName || 'Learner',
          userEmail: u?.email || '',
        };
      }),
      wisdomHistory: wisdomHistoryDocs.map((h) => h.toDTO()),
      dailyTrend: this.buildZeroFilledDateSeries(safeDays, seriesMap, ['interactions']),
    };
  }

  public async getTranslationAnalytics(days = 14) {
    const safeDays = Math.min(90, Math.max(7, days));
    const windowStart = this.getDateWindowStart(safeDays);

    const [
      totalManuscripts,
      totalTranslationEvents,
      manuscriptLanguages,
      languagePairUsage,
      dailyTranslations,
    ] = await Promise.all([
      ManuscriptModel.countDocuments({}),
      UserActivityModel.countDocuments({ feature: 'translation' }),
      ManuscriptModel.aggregate([
        { $group: { _id: '$originalLanguage', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      UserActivityModel.aggregate([
        { $match: { feature: 'translation' } },
        {
          $group: {
            _id: {
              source: '$metadata.sourceLanguage',
              target: '$metadata.targetLanguage',
              mode: '$metadata.mode',
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 12 },
      ]),
      UserActivityModel.aggregate([
        { $match: { feature: 'translation', timestamp: { $gte: windowStart } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
            translations: { $sum: 1 },
          },
        },
      ]),
    ]);

    const seriesMap = new Map<string, Record<string, number>>();
    for (const row of dailyTranslations) {
      seriesMap.set(row._id, { translations: row.translations });
    }

    return {
      summary: {
        totalManuscripts,
        totalTranslationEvents,
      },
      manuscriptLanguages: manuscriptLanguages.map((m) => ({
        language: m._id || 'sa',
        count: m.count,
      })),
      languagePairUsage: languagePairUsage.map((l) => ({
        sourceLanguage: l._id?.source || 'sa',
        targetLanguage: l._id?.target || 'en',
        mode: l._id?.mode || 'translate',
        count: l.count,
      })),
      dailyTrend: this.buildZeroFilledDateSeries(safeDays, seriesMap, ['translations']),
    };
  }

  public async getAyurvedaAndGraphAnalytics(days = 14) {
    const safeDays = Math.min(90, Math.max(7, days));
    const windowStart = this.getDateWindowStart(safeDays);

    const [
      totalAyurvedaProfiles,
      doshaDistribution,
      ayurvedaEvents,
      graphEvents,
      totalGraphNodes,
      totalGraphEdges,
      topHerbsAndTopics,
      topGraphNodes,
      dailyTrendRows,
    ] = await Promise.all([
      AyurvedaProfileModel.countDocuments({}),
      AyurvedaProfileModel.aggregate([
        { $group: { _id: '$prakriti.dominantDosha', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      UserActivityModel.countDocuments({ feature: 'ayurveda' }),
      UserActivityModel.countDocuments({ feature: 'graph' }),
      KnowledgeNodeModel.countDocuments({}),
      KnowledgeEdgeModel.countDocuments({}),
      UserActivityModel.aggregate([
        { $match: { feature: 'ayurveda', entityTitle: { $ne: null } } },
        { $group: { _id: '$entityTitle', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      UserActivityModel.aggregate([
        { $match: { feature: 'graph', entityTitle: { $ne: null } } },
        { $group: { _id: '$entityTitle', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      UserActivityModel.aggregate([
        {
          $match: {
            feature: { $in: ['ayurveda', 'graph'] },
            timestamp: { $gte: windowStart },
          },
        },
        {
          $group: {
            _id: {
              date: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
              feature: '$feature',
            },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const seriesMap = new Map<string, Record<string, number>>();
    for (const row of dailyTrendRows) {
      const existing = seriesMap.get(row._id.date) || {};
      existing[row._id.feature] = row.count;
      seriesMap.set(row._id.date, existing);
    }

    return {
      summary: {
        totalAyurvedaProfiles,
        ayurvedaInteractions: ayurvedaEvents,
        graphInteractions: graphEvents,
        totalGraphNodes,
        totalGraphEdges,
      },
      doshaDistribution: doshaDistribution.map((d) => ({
        dosha: d._id || 'unknown',
        count: d.count,
      })),
      topAyurvedaItems: topHerbsAndTopics.map((h) => ({
        name: h._id,
        views: h.count,
      })),
      topGraphNodes: topGraphNodes.map((n) => ({
        name: n._id,
        selections: n.count,
      })),
      dailyTrend: this.buildZeroFilledDateSeries(safeDays, seriesMap, ['ayurveda', 'graph']),
    };
  }

  public async getQuizAnalytics(days = 14) {
    const safeDays = Math.min(90, Math.max(7, days));
    const windowStart = this.getDateWindowStart(safeDays);

    const [
      totalQuizzes,
      totalAttempts,
      aggregateStats,
      byDomain,
      byDifficulty,
      recentAttempts,
      dailyAttempts,
      weakAreasAgg,
    ] = await Promise.all([
      QuizModel.countDocuments({}),
      QuizAttemptModel.countDocuments({}),
      QuizAttemptModel.aggregate([
        {
          $group: {
            _id: null,
            avgPercentage: { $avg: '$percentage' },
            passedCount: { $sum: { $cond: ['$passed', 1, 0] } },
            avgTimeSeconds: { $avg: '$timeSpentSeconds' },
          },
        },
      ]),
      QuizAttemptModel.aggregate([
        {
          $group: {
            _id: '$domain',
            attempts: { $sum: 1 },
            avgScore: { $avg: '$percentage' },
            passedCount: { $sum: { $cond: ['$passed', 1, 0] } },
          },
        },
        { $sort: { attempts: -1 } },
      ]),
      QuizAttemptModel.aggregate([
        {
          $group: {
            _id: '$difficulty',
            attempts: { $sum: 1 },
            avgScore: { $avg: '$percentage' },
          },
        },
      ]),
      QuizAttemptModel.find({})
        .sort({ completedAt: -1 })
        .limit(12)
        .populate('userId', 'displayName email')
        .exec(),
      QuizAttemptModel.aggregate([
        { $match: { completedAt: { $gte: windowStart } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } },
            attempts: { $sum: 1 },
          },
        },
      ]),
      QuizAttemptModel.aggregate([
        { $unwind: '$weakAreas' },
        { $group: { _id: '$weakAreas', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
    ]);

    const stats = aggregateStats[0];
    const passRate =
      totalAttempts > 0 && stats ? Math.round((stats.passedCount / totalAttempts) * 100) : 0;

    const seriesMap = new Map<string, Record<string, number>>();
    for (const row of dailyAttempts) {
      seriesMap.set(row._id, { attempts: row.attempts });
    }

    return {
      summary: {
        totalQuizzes,
        totalAttempts,
        avgScorePercentage: Math.round(stats?.avgPercentage || 0),
        passRatePercentage: passRate,
        avgTimeSeconds: Math.round(stats?.avgTimeSeconds || 0),
      },
      byDomain: byDomain.map((d) => ({
        domain: d._id,
        attempts: d.attempts,
        avgScore: Math.round(d.avgScore || 0),
        passRate: d.attempts > 0 ? Math.round((d.passedCount / d.attempts) * 100) : 0,
      })),
      byDifficulty: byDifficulty.map((d) => ({
        difficulty: d._id,
        attempts: d.attempts,
        avgScore: Math.round(d.avgScore || 0),
      })),
      weakAreas: weakAreasAgg.map((w) => ({
        topic: w._id,
        occurrences: w.count,
      })),
      recentAttempts: recentAttempts.map((a) => {
        const u = a.userId as unknown as { displayName?: string; email?: string } | null;
        return {
          ...a.toDTO(),
          userName: u?.displayName || 'Learner',
          userEmail: u?.email || '',
        };
      }),
      dailyTrend: this.buildZeroFilledDateSeries(safeDays, seriesMap, ['attempts']),
    };
  }

  public async getGamificationAnalytics() {
    const [
      totalProfiles,
      totalsAgg,
      levelBreakdown,
      topLeaderboard,
      badgeCounts,
      gamificationEvents,
    ] = await Promise.all([
      GamificationProfileModel.countDocuments({}),
      GamificationProfileModel.aggregate([
        {
          $group: {
            _id: null,
            totalXp: { $sum: '$xp' },
            avgXp: { $avg: '$xp' },
            totalCoins: { $sum: '$coins' },
            totalQuestsCompleted: { $sum: '$stats.questsCompleted' },
            totalPuzzlesSolved: { $sum: '$stats.puzzlesSolved' },
            avgStreakDays: { $avg: '$stats.streakDays' },
            maxStreakDays: { $max: '$stats.streakDays' },
          },
        },
      ]),
      GamificationProfileModel.aggregate([
        { $group: { _id: '$level', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      GamificationProfileModel.find({})
        .sort({ xp: -1 })
        .limit(12)
        .populate('userId', 'displayName email role')
        .exec(),
      GamificationProfileModel.aggregate([
        { $unwind: '$badges' },
        { $group: { _id: '$badges', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 12 },
      ]),
      UserActivityModel.countDocuments({ feature: 'gamification' }),
    ]);

    const totals = totalsAgg[0];

    return {
      summary: {
        totalProfiles,
        totalXp: totals?.totalXp || 0,
        avgXp: Math.round(totals?.avgXp || 0),
        totalCoins: totals?.totalCoins || 0,
        totalQuestsCompleted: totals?.totalQuestsCompleted || 0,
        totalPuzzlesSolved: totals?.totalPuzzlesSolved || 0,
        avgStreakDays: Math.round((totals?.avgStreakDays || 0) * 10) / 10,
        maxStreakDays: totals?.maxStreakDays || 0,
        gamificationEvents,
      },
      levelDistribution: levelBreakdown.map((l) => ({
        level: l._id || 'shishya',
        count: l.count,
      })),
      badgeDistribution: badgeCounts.map((b) => ({
        badge: b._id,
        count: b.count,
      })),
      leaderboard: topLeaderboard.map((p, index) => {
        const u = p.userId as unknown as {
          displayName?: string;
          email?: string;
          role?: string;
        } | null;
        return {
          rank: index + 1,
          userId: p.userId ? p.userId.toString() : '',
          userName: u?.displayName || 'Seeker',
          userEmail: u?.email || '',
          xp: p.xp,
          coins: p.coins,
          level: p.level,
          streakDays: p.stats?.streakDays || 0,
          questsCompleted: p.stats?.questsCompleted || 0,
          puzzlesSolved: p.stats?.puzzlesSolved || 0,
          badgesCount: p.badges?.length || 0,
        };
      }),
    };
  }

  public async listFeedback(params: {
    page?: number;
    limit?: number;
    status?: string;
    category?: string;
    search?: string;
  }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 20));
    const filter: Record<string, unknown> = {};

    if (params.status && ['open', 'in_review', 'resolved', 'dismissed'].includes(params.status)) {
      filter.status = params.status;
    }
    if (
      params.category &&
      ['bug', 'feature', 'content', 'accuracy', 'ux', 'general'].includes(params.category)
    ) {
      filter.category = params.category;
    }
    if (params.search && params.search.trim()) {
      const escaped = params.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [
        { subject: regex },
        { message: regex },
        { userName: regex },
        { userEmail: regex },
      ];
    }

    const result = await this.feedbackRepo.paginate(
      filter,
      { page, limit },
      undefined,
      { createdAt: -1 }
    );

    const [statusCounts, ratingAgg] = await Promise.all([
      FeedbackModel.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      FeedbackModel.aggregate([
        { $match: { rating: { $ne: null } } },
        { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
      ]),
    ]);

    const countsByStatus: Record<string, number> = {
      open: 0,
      in_review: 0,
      resolved: 0,
      dismissed: 0,
    };
    for (const s of statusCounts) {
      countsByStatus[s._id] = s.count;
    }

    return {
      items: result.items.map((f) => f.toDTO()),
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
      summary: {
        countsByStatus,
        avgRating: ratingAgg[0] ? Math.round(ratingAgg[0].avgRating * 10) / 10 : null,
        ratedCount: ratingAgg[0]?.count || 0,
      },
    };
  }

  public async updateFeedbackStatus(
    feedbackId: string,
    status: FeedbackStatus,
    adminNotes: string | undefined,
    actor: AdminActor
  ) {
    if (!Types.ObjectId.isValid(feedbackId)) {
      throw new BadRequestError('Invalid feedback ID format');
    }

    const updated = await this.feedbackRepo.updateStatus(feedbackId, status, actor.id, adminNotes);
    if (!updated) {
      throw new NotFoundError('Feedback record not found');
    }

    await this.adminLogRepo.recordLog({
      adminId: actor.id,
      adminEmail: actor.email,
      adminName: actor.displayName,
      action: 'feedback_updated',
      targetType: 'feedback',
      targetId: feedbackId,
      targetEmail: updated.userEmail,
      details: { status, hasNotes: Boolean(adminNotes) },
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    });

    return updated.toDTO();
  }

  public async listAdminLogs(params: {
    page?: number;
    limit?: number;
    action?: string;
    search?: string;
  }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 25));
    const filter: Record<string, unknown> = {};

    if (params.action && params.action !== 'all') {
      filter.action = params.action;
    }
    if (params.search && params.search.trim()) {
      const escaped = params.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ adminEmail: regex }, { adminName: regex }, { targetEmail: regex }];
    }

    const total = await AdminLogModel.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const docs = await AdminLogModel.find(filter)
      .sort({ timestamp: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .exec();

    return {
      items: docs.map((d) => d.toDTO()),
      total,
      page,
      limit,
      totalPages,
    };
  }

  public async listAuthorizedAdmins() {
    await this.adminUserRepo.ensureSeededFromEnv(this.config.ADMIN_EMAILS);
    const docs = await this.adminUserRepo.listAllAdmins();
    return {
      items: docs.map((d) => d.toDTO()),
      total: docs.length,
    };
  }

  public async addAuthorizedAdmin(
    email: string,
    fullName: string | undefined,
    actor: AdminActor
  ) {
    await this.adminUserRepo.ensureSeededFromEnv(this.config.ADMIN_EMAILS);
    const normalizedEmail = email.toLowerCase().trim();
    const record = await this.adminUserRepo.addAdminEmail(normalizedEmail, actor.email, fullName);

    // Sync user role if account already exists in users collection
    const existingUser = await this.userRepo.findByEmail(normalizedEmail);
    if (existingUser && existingUser.role !== 'admin') {
      await this.userRepo.updateById(existingUser._id.toString(), { $set: { role: 'admin' } });
    }

    await this.adminLogRepo.recordLog({
      adminId: actor.id,
      adminEmail: actor.email,
      adminName: actor.displayName,
      action: 'admin_added',
      targetType: 'user',
      targetId: record._id.toString(),
      targetEmail: normalizedEmail,
      details: { fullName: fullName || null },
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    });

    return record.toDTO();
  }

  public async removeAuthorizedAdmin(adminRecordId: string, actor: AdminActor) {
    if (!Types.ObjectId.isValid(adminRecordId)) {
      throw new BadRequestError('Invalid admin record ID format');
    }

    const allAdmins = await this.adminUserRepo.listAllAdmins();
    if (allAdmins.length <= 1) {
      throw new BadRequestError('At least one authorized admin must remain in the database');
    }

    const target = await this.adminUserRepo.findById(adminRecordId);
    if (!target) {
      throw new NotFoundError('Authorized admin entry not found');
    }

    if (target.email.toLowerCase().trim() === actor.email.toLowerCase().trim()) {
      throw new ForbiddenError('Admins cannot remove themselves from authorized admins');
    }

    await this.adminUserRepo.removeAdminById(adminRecordId);

    // Downgrade corresponding account in users collection if present
    const linkedUser = await this.userRepo.findByEmail(target.email);
    if (linkedUser && linkedUser.role === 'admin') {
      await this.userRepo.updateById(linkedUser._id.toString(), { $set: { role: 'learner' } });
    }

    await this.adminLogRepo.recordLog({
      adminId: actor.id,
      adminEmail: actor.email,
      adminName: actor.displayName,
      action: 'admin_removed',
      targetType: 'user',
      targetId: adminRecordId,
      targetEmail: target.email,
      details: {},
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    });

    return { removedEmail: target.email };
  }

  public async getSettingsSummary() {
    await this.adminUserRepo.ensureSeededFromEnv(this.config.ADMIN_EMAILS);
    const adminDocs = await this.adminUserRepo.listAllAdmins();
    const authorizedAdminEmails = adminDocs.map((a) => a.email);

    return {
      database: {
        connected: mongoose.connection.readyState === 1,
        databaseName: mongoose.connection.db?.databaseName || this.config.MONGODB_DB_NAME,
        collections: [
          'users',
          'admin_users',
          'user_activities',
          'user_sessions',
          'wisdom_history',
          'quiz_attempts',
          'feedback',
          'admin_logs',
        ],
      },
      security: {
        authorizedAdminCount: adminDocs.length,
        authorizedAdminEmails,
        authorizedAdmins: adminDocs.map((a) => a.toDTO()),
        rateLimiting: {
          globalRequestsPerMin: this.config.NODE_ENV === 'test' ? 1000 : 120,
          authRequestsPerMin: this.config.NODE_ENV === 'test' ? 1000 : 15,
        },
        authNotice:
          'Simple Name + Email login is active for the initial prototype. Add OTP or magic-link email ownership verification before production admin use on untrusted networks.',
      },
      providers: {
        environment: this.config.NODE_ENV,
        aiProvider: this.config.AI_PROVIDER,
        embeddingProvider: this.config.EMBEDDING_PROVIDER,
        vectorStoreProvider: this.config.VECTOR_STORE_PROVIDER,
        storageProvider: this.config.STORAGE_PROVIDER,
      },
    };
  }
}
