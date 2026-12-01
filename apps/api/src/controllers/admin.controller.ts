import { Request, Response, NextFunction } from 'express';
import { AdminService, AdminActor } from '../services/admin.service.js';

export class AdminController {
  private readonly adminService: AdminService;

  constructor(adminService: AdminService) {
    this.adminService = adminService;
  }

  private getActor(req: Request): AdminActor {
    return {
      id: req.user!.sub,
      email: req.user!.email,
      displayName: req.user!.displayName,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    };
  }

  public getOverview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const days = req.query.days ? parseInt(req.query.days as string, 10) : 14;
      const data = await this.adminService.getOverview(Number.isNaN(days) ? 14 : days);
      res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  };

  public listUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
      const search = typeof req.query.q === 'string' ? req.query.q : undefined;
      const role = typeof req.query.role === 'string' ? req.query.role : undefined;
      const status = typeof req.query.status === 'string' ? req.query.status : undefined;

      const data = await this.adminService.listUsers({
        page: Number.isNaN(page) ? 1 : page,
        limit: Number.isNaN(limit) ? 20 : limit,
        search,
        role,
        status,
      });

      res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  };

  public updateUserRole = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { userId } = req.params;
      const { role } = req.body;
      const user = await this.adminService.updateUserRole(userId, role, this.getActor(req));
      res.status(200).json({ success: true, data: { user } });
    } catch (err) {
      next(err);
    }
  };

  public updateUserStatus = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { userId } = req.params;
      const { status } = req.body;
      const user = await this.adminService.updateUserStatus(userId, status, this.getActor(req));
      res.status(200).json({ success: true, data: { user } });
    } catch (err) {
      next(err);
    }
  };

  public listActivities = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 25;
      const data = await this.adminService.listActivities({
        page: Number.isNaN(page) ? 1 : page,
        limit: Number.isNaN(limit) ? 25 : limit,
        feature: typeof req.query.feature === 'string' ? req.query.feature : undefined,
        eventType: typeof req.query.eventType === 'string' ? req.query.eventType : undefined,
        search: typeof req.query.q === 'string' ? req.query.q : undefined,
        from: typeof req.query.from === 'string' ? req.query.from : undefined,
        to: typeof req.query.to === 'string' ? req.query.to : undefined,
      });
      res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  };

  public getScriptureAnalytics = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const days = req.query.days ? parseInt(req.query.days as string, 10) : 14;
      const data = await this.adminService.getScriptureAnalytics(Number.isNaN(days) ? 14 : days);
      res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  };

  public getMentorAnalytics = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const days = req.query.days ? parseInt(req.query.days as string, 10) : 14;
      const search = typeof req.query.q === 'string' ? req.query.q : undefined;
      const data = await this.adminService.getMentorAnalytics(Number.isNaN(days) ? 14 : days, search);
      res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  };

  public getTranslationAnalytics = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const days = req.query.days ? parseInt(req.query.days as string, 10) : 14;
      const data = await this.adminService.getTranslationAnalytics(Number.isNaN(days) ? 14 : days);
      res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  };

  public getAyurvedaAndGraphAnalytics = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const days = req.query.days ? parseInt(req.query.days as string, 10) : 14;
      const data = await this.adminService.getAyurvedaAndGraphAnalytics(
        Number.isNaN(days) ? 14 : days
      );
      res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  };

  public getQuizAnalytics = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const days = req.query.days ? parseInt(req.query.days as string, 10) : 14;
      const data = await this.adminService.getQuizAnalytics(Number.isNaN(days) ? 14 : days);
      res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  };

  public getGamificationAnalytics = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const data = await this.adminService.getGamificationAnalytics();
      res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  };

  public listFeedback = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
      const data = await this.adminService.listFeedback({
        page: Number.isNaN(page) ? 1 : page,
        limit: Number.isNaN(limit) ? 20 : limit,
        status: typeof req.query.status === 'string' ? req.query.status : undefined,
        category: typeof req.query.category === 'string' ? req.query.category : undefined,
        search: typeof req.query.q === 'string' ? req.query.q : undefined,
      });
      res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  };

  public updateFeedback = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { feedbackId } = req.params;
      const { status, adminNotes } = req.body;
      const feedback = await this.adminService.updateFeedbackStatus(
        feedbackId,
        status,
        adminNotes,
        this.getActor(req)
      );
      res.status(200).json({ success: true, data: { feedback } });
    } catch (err) {
      next(err);
    }
  };

  public listAdminLogs = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 25;
      const data = await this.adminService.listAdminLogs({
        page: Number.isNaN(page) ? 1 : page,
        limit: Number.isNaN(limit) ? 25 : limit,
        action: typeof req.query.action === 'string' ? req.query.action : undefined,
        search: typeof req.query.q === 'string' ? req.query.q : undefined,
      });
      res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  };

  public listAdmins = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.adminService.listAuthorizedAdmins();
      res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  };

  public addAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email, fullName } = req.body;
      const admin = await this.adminService.addAuthorizedAdmin(email, fullName, this.getActor(req));
      res.status(201).json({ success: true, data: { admin } });
    } catch (err) {
      next(err);
    }
  };

  public removeAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { adminId } = req.params;
      const result = await this.adminService.removeAuthorizedAdmin(adminId, this.getActor(req));
      res.status(200).json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  public getSettings = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.adminService.getSettingsSummary();
      res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  };
}
