export type AuthMode = 'iarty_sso' | 'hybrid' | 'local';

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
  prefLevel: number;
  avatar: string | null;
  emailVerified: boolean;
  theme: 'light' | 'dark' | 'system';
  provider: string;
  remindersEnabled: boolean;
  createdAt?: string;
}

export interface AuthModeInfo {
  authMode: AuthMode;
  paymentProvider: 'iarty' | 'direct_midtrans';
  iartySsoEnabled: boolean;
  localAuthEnabled: boolean;
}

export interface AuthResponseData {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  code?: string;
  data: T;
}
