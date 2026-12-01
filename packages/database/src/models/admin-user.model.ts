import mongoose, { Document, Schema, Types } from 'mongoose';
import { AdminUserDTO } from '@ai-gurukul/types';

export interface IAdminUser {
  email: string;
  fullName?: string | null;
  addedBy?: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAdminUserDocument extends IAdminUser, Document {
  _id: Types.ObjectId;
  toDTO(): AdminUserDTO;
}

const AdminUserSchema = new Schema<IAdminUserDocument>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    fullName: {
      type: String,
      trim: true,
      default: null,
    },
    addedBy: {
      type: String,
      lowercase: true,
      trim: true,
      default: 'system',
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    collection: 'admin_users',
    timestamps: true,
    strict: 'throw',
  }
);

AdminUserSchema.index({ email: 1, isActive: 1 });

AdminUserSchema.methods.toDTO = function (): AdminUserDTO {
  return {
    id: this._id.toString(),
    email: this.email,
    fullName: this.fullName || null,
    addedBy: this.addedBy || 'system',
    isActive: this.isActive ?? true,
    createdAt: this.createdAt ? this.createdAt.toISOString() : new Date().toISOString(),
    updatedAt: this.updatedAt ? this.updatedAt.toISOString() : new Date().toISOString(),
  };
};

export const AdminUserModel = mongoose.model<IAdminUserDocument>('AdminUser', AdminUserSchema);
