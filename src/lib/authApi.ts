import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { MobileConfig } from '@/config/env';
import type { ApiEnvelope, AuthModeInfo, AuthResponseData, User } from '@/types/auth';
import { api, baseClient } from './api';
import { clearRefreshToken, getRefreshToken, setRefreshToken } from './authStorage';

export async function fetchAuthMode(): Promise<AuthModeInfo> {
  const res = await baseClient.get<ApiEnvelope<AuthModeInfo>>('/auth/mode');
  return res.data.data;
}

export async function loginWithEmail(email: string, password: string): Promise<AuthResponseData> {
  const res = await baseClient.post<ApiEnvelope<AuthResponseData>>('/auth/login', {
    email,
    password,
    remember: true,
  });
  const data = res.data.data;
  await setRefreshToken(data.refreshToken);
  return data;
}

export async function registerWithEmail(name: string, email: string, password: string): Promise<AuthResponseData> {
  const res = await baseClient.post<ApiEnvelope<AuthResponseData>>('/auth/register', {
    name,
    email,
    password,
    remember: true,
  });
  const data = res.data.data;
  await setRefreshToken(data.refreshToken);
  return data;
}

export async function loginWithIartySso(): Promise<AuthResponseData | null> {
  const startUrl = `${MobileConfig.apiUrl}/auth/iarty/start?client=mobile`;
  const result = await WebBrowser.openAuthSessionAsync(startUrl, MobileConfig.ssoCallbackUrl);
  if (result.type !== 'success' || !result.url) return null;

  const parsed = Linking.parse(result.url);
  const rawError = parsed.queryParams?.error;
  if (rawError) {
    throw new Error(`SSO gagal: ${String(rawError)}`);
  }
  const rawCode = parsed.queryParams?.code;
  const code = typeof rawCode === 'string' ? rawCode.trim() : '';
  if (!code) {
    throw new Error('Kode autentikasi SSO tidak ditemukan.');
  }

  const res = await baseClient.post<ApiEnvelope<AuthResponseData>>('/auth/iarty/mobile-exchange', { code });
  const data = res.data.data;
  await setRefreshToken(data.refreshToken);
  return data;
}

export async function logoutMobile(): Promise<void> {
  const refreshToken = await getRefreshToken();
  try {
    await baseClient.post('/auth/logout', refreshToken ? { refreshToken } : {});
  } catch {
    // Always clear local session even if server is unreachable.
  } finally {
    await clearRefreshToken();
  }
}

export async function fetchMe(): Promise<User> {
  const res = await api.get<ApiEnvelope<User>>('/auth/me');
  return res.data.data;
}
