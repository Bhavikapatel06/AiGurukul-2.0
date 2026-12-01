import { parseAdminEmails } from '@ai-gurukul/config';
import { AdminUserModel, BaseRepository, IAdminUserDocument } from '@ai-gurukul/database';

export class AdminUserRepository extends BaseRepository<IAdminUserDocument> {
  constructor() {
    super(AdminUserModel);
  }

  /**
   * Bootstraps the admin_users collection from ADMIN_EMAILS ONLY if the collection
   * currently has zero records, preserving subsequent add/remove changes made in the DB.
   */
  public async ensureSeededFromEnv(rawAdminEmails?: string): Promise<void> {
    const count = await this.model.countDocuments({}).exec();
    if (count > 0) return;

    const initialEmails = parseAdminEmails(rawAdminEmails);
    if (initialEmails.length === 0) return;

    await this.model.insertMany(
      initialEmails.map((email) => ({
        email,
        fullName: null,
        addedBy: 'system_bootstrap',
        isActive: true,
      })),
      { ordered: false }
    ).catch(() => {});
  }

  public async listAllAdmins(): Promise<IAdminUserDocument[]> {
    return this.model.find({ isActive: true }).sort({ createdAt: 1 }).exec();
  }

  public async getAuthorizedEmails(fallbackEnvEmails?: string): Promise<string[]> {
    const count = await this.model.countDocuments({}).exec();
    if (count === 0) {
      await this.ensureSeededFromEnv(fallbackEnvEmails);
    }
    const activeAdmins = await this.model.find({ isActive: true }).select('email').exec();
    if (activeAdmins.length > 0) {
      return activeAdmins.map((a) => a.email.toLowerCase().trim());
    }
    return parseAdminEmails(fallbackEnvEmails);
  }

  public async isAuthorizedAdminEmail(
    email: string,
    fallbackEnvEmails?: string
  ): Promise<boolean> {
    const normalized = email.toLowerCase().trim();
    const list = await this.getAuthorizedEmails(fallbackEnvEmails);
    return list.includes(normalized);
  }

  public async addAdminEmail(
    email: string,
    addedBy: string,
    fullName?: string
  ): Promise<IAdminUserDocument> {
    const normalized = email.toLowerCase().trim();
    const existing = await this.model.findOne({ email: normalized }).exec();
    if (existing) {
      existing.isActive = true;
      if (fullName && fullName.trim()) {
        existing.fullName = fullName.trim();
      }
      existing.addedBy = addedBy.toLowerCase().trim();
      return existing.save();
    }

    const doc = new this.model({
      email: normalized,
      fullName: fullName ? fullName.trim() : null,
      addedBy: addedBy.toLowerCase().trim(),
      isActive: true,
    });
    return doc.save();
  }

  public async removeAdminById(id: string): Promise<IAdminUserDocument | null> {
    return this.model.findByIdAndDelete(id).exec();
  }
}
