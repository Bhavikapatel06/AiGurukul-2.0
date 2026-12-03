import { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import { UserActivityRepository, UserRepository } from '../repositories/index.js';
import { detectDeviceType, sanitizeActivityMetadata } from '../utils/device.util.js';

interface DedupEntry {
  expiresAt: number;
}

export class ActivityController {
  private readonly activityRepo: UserActivityRepository;
  private readonly userRepo: UserRepository;
  private readonly recentEvents = new Map<string, DedupEntry>();

  constructor(activityRepo: UserActivityRepository, userRepo: UserRepository) {
    this.activityRepo = activityRepo;
    this.userRepo = userRepo;
  }

  private isDuplicate(key: string): boolean {
    const now = Date.now();
    // Periodically prune stale keys
    if (this.recentEvents.size > 2000) {
      for (const [k, v] of this.recentEvents.entries()) {
        if (v.expiresAt <= now) this.recentEvents.delete(k);
      }
    }
    const existing = this.recentEvents.get(key);
    if (existing && existing.expiresAt > now) {
      return true;
    }
    this.recentEvents.set(key, { expiresAt: now + 5000 });
    return false;
  }

  public track = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const {
        eventType,
        feature,
        path,
        entityId,
        entityTitle,
        metadata,
        durationSeconds,
        deviceType,
      } = req.body;

      const actorKey = req.user?.sub || req.ip || 'anon';
      const dedupKey = `${actorKey}:${eventType}:${feature}:${path}:${entityId || ''}`;
      if (this.isDuplicate(dedupKey)) {
        res.status(200).json({ success: true, data: { deduplicated: true } });
        return;
      }

      let userEmail: string | null = req.user?.email || null;
      let userName: string | null = req.user?.displayName || null;

      if (req.user?.sub && (!userEmail || !userName)) {
        const user = await this.userRepo.findById(req.user.sub).catch(() => null);
        if (user) {
          userEmail = user.email;
          userName = user.displayName;
        }
      }

      const resolvedDevice = deviceType || detectDeviceType(req.headers['user-agent']);

      const created = await this.activityRepo.recordActivity({
        userId: req.user?.sub || null,
        userEmail,
        userName,
        eventType,
        feature,
        path,
        entityId: entityId || null,
        entityTitle: entityTitle || null,
        metadata: sanitizeActivityMetadata(metadata),
        durationSeconds: typeof durationSeconds === 'number' ? durationSeconds : 0,
        deviceType: resolvedDevice,
      });

      res.status(201).json({
        success: true,
        data: { activity: created.toDTO() },
      });
    } catch (err) {
      next(err);
    }
  };

  public listMine = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.sub;
      if (!userId) {
        res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        });
        return;
      }

      const page = req.query.page ? Math.max(1, parseInt(req.query.page as string, 10) || 1) : 1;
      const limit = req.query.limit
        ? Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 20))
        : 20;

      if (!Types.ObjectId.isValid(userId)) {
        res.status(200).json({
          success: true,
          data: {
            items: [],
            total: 0,
            page,
            limit,
            totalPages: 0,
          },
        });
        return;
      }

      const result = await this.activityRepo.paginate(
        { userId: new Types.ObjectId(userId) },
        { page, limit },
        undefined,
        { timestamp: -1 }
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
