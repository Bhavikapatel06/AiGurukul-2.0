import { SupportedLanguage } from './language.js';
import { DeviceCategory, UserAccountStatus } from './admin.js';
export { SupportedLanguage };

export type UserRole = 'learner' | 'scholar' | 'admin';

export type WisdomPersona = 'krishna' | 'chanakya' | 'vaidya' | 'vyasa' | 'patanjali';

export interface UserPreferences {
  defaultPersona: WisdomPersona;
  language: SupportedLanguage;
  notificationsEnabled: boolean;
}

export interface OAuthProviderInfo {
  provider: 'google';
  providerId: string;
  email?: string;
}

export interface UserDTO {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  status?: UserAccountStatus;
  preferences: UserPreferences;
  isEmailVerified: boolean;
  oauthProviders?: OAuthProviderInfo[];
  lastLogin?: string | null;
  loginCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface SessionDTO {
  id: string;
  userId: string;
  isValid: boolean;
  loginMethod?: 'name_email' | 'password' | 'google';
  deviceType?: DeviceCategory;
  userAgent?: string;
  ipAddress?: string;
  lastActivityAt?: string | null;
  logoutAt?: string | null;
  durationSeconds?: number;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponseData {
  user: UserDTO;
  tokens?: AuthTokens;
}

export interface JwtUserPayload {
  sub: string;
  email: string;
  displayName: string;
  role: UserRole;
}

export interface RegisterRequestDTO {
  email: string;
  password: string;
  displayName: string;
  preferredPersona?: WisdomPersona;
  language?: SupportedLanguage;
}

export interface LoginRequestDTO {
  email: string;
  password: string;
}

export interface GoogleAuthRequestDTO {
  idToken: string;
}

export interface UpdateProfileDTO {
  displayName?: string;
  preferences?: Partial<UserPreferences>;
}

export interface ChangePasswordDTO {
  currentPassword: string;
  newPassword: string;
}
