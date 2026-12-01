import { Request, Response, NextFunction } from 'express';
import { BadRequestError } from '@ai-gurukul/types';
import {
  FeedbackRepository,
  UserActivityRepository,
  UserRepository,
} from '../repositories/index.js';
import { detectDeviceType } from '../utils/device.util.js';

export class FeedbackController {
  private readonly feedbackRepo: FeedbackRepository;
  private readonly userRepo: UserRepository;
  private readonly activityRepo: UserActivityRepository;

  constructor(
    feedbackRepo: FeedbackRepository,
    userRepo: UserRepository,
    activityRepo: UserActivityRepository
  ) {
    this.feedbackRepo = feedbackRepo;
    this.userRepo = userRepo;
    this.activityRepo = activityRepo;
  }

  public submit = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userName, userEmail, category, rating, subject, message, pagePath } = req.body;

      let resolvedName = userName?.trim() || req.user?.displayName || '';
      let resolvedEmail = userEmail?.toLowerCase().trim() || req.user?.email || '';

      if (req.user?.sub && (!resolvedName || !resolvedEmail)) {
        const user = await this.userRepo.findById(req.user.sub).catch(() => null);
        if (user) {
          resolvedName = resolvedName || user.displayName;
          resolvedEmail = resolvedEmail || user.email;
        }
      }

      if (!resolvedName || resolvedName.length < 2) {
        throw new BadRequestError('Please provide your name');
      }
      if (!resolvedEmail || !resolvedEmail.includes('@')) {
        throw new BadRequestError('Please provide a valid email address');
      }

      const feedback = await this.feedbackRepo.createFeedback({
        userId: req.user?.sub || null,
        userName: resolvedName,
        userEmail: resolvedEmail,
        category,
        rating: typeof rating === 'number' ? rating : null,
        subject,
        message,
        pagePath: pagePath || '/',
      });

      // Non-blocking activity tracking
      this.activityRepo
        .recordActivity({
          userId: req.user?.sub || null,
          userEmail: resolvedEmail,
          userName: resolvedName,
          eventType: 'feedback_submitted',
          feature: 'feedback',
          path: pagePath || '/feedback',
          entityId: feedback._id.toString(),
          entityTitle: subject,
          metadata: { category, rating: rating ?? null },
          deviceType: detectDeviceType(req.headers['user-agent']),
        })
        .catch(() => {});

      res.status(201).json({
        success: true,
        data: { feedback: feedback.toDTO() },
      });
    } catch (err) {
      next(err);
    }
  };

  public listMine = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = req.query.page ? Math.max(1, parseInt(req.query.page as string, 10) || 1) : 1;
      const limit = req.query.limit
        ? Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 20))
        : 20;

      const result = await this.feedbackRepo.paginate(
        { userId: req.user!.sub },
        { page, limit },
        undefined,
        { createdAt: -1 }
      );

      res.status(200).json({
        success: true,
        data: {
          items: result.items.map((item) => item.toDTO()),
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
        },
      });
    } catch (err) {
      next(err);
    }
  };
}
