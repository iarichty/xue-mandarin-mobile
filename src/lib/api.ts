import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import { MobileConfig } from '@/config/env';
import type { ApiEnvelope, AuthResponseData, User } from '@/types/auth';
import { clearRefreshToken, getRefreshToken, setRefreshToken } from './authStorage';
import { emitSessionLost, getAccessToken, setAccessToken } from './tokenStore';

const mobileHeaders = {
  'Content-Type': 'application/json',
  'x-client': 'mobile',
};

export const baseClient: AxiosInstance = axios.create({
  baseURL: MobileConfig.apiUrl,
  timeout: 22000,
  headers: mobileHeaders,
});

export const api: AxiosInstance = axios.create({
  baseURL: MobileConfig.apiUrl,
  timeout: 22000,
  headers: mobileHeaders,
});

let refreshPromise: Promise<{
  accessToken: string | null;
  reason: 'OK' | 'SESSION_REVOKED' | 'EXPIRED' | 'NO_SESSION' | 'NETWORK';
  user?: User;
}> | null = null;

export async function refreshMobileSession() {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const storedRefresh = await getRefreshToken();
    if (!storedRefresh) {
      return { accessToken: null, reason: 'NO_SESSION' as const };
    }

    try {
      const res = await baseClient.post<ApiEnvelope<AuthResponseData>>('/auth/refresh', {
        refreshToken: storedRefresh,
      });
      const data = res.data?.data;
      if (!data?.accessToken || !data?.refreshToken) {
        return { accessToken: null, reason: 'EXPIRED' as const };
      }
      await setRefreshToken(data.refreshToken);
      setAccessToken(data.accessToken);
      return { accessToken: data.accessToken, reason: 'OK' as const, user: data.user };
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        const code = err.response?.data?.code;
        if (!err.response || status === 429 || (status && status >= 500)) {
          // Transient network/rate-limit/cold-start error — keep stored refresh token.
          return { accessToken: null, reason: 'NETWORK' as const };
        }
        if (status === 401 || status === 403) {
          await clearRefreshToken();
          setAccessToken(null);
          if (status === 401 && code === 'SESSION_REVOKED') {
            return { accessToken: null, reason: 'SESSION_REVOKED' as const };
          }
          return { accessToken: null, reason: 'EXPIRED' as const };
        }
        return { accessToken: null, reason: 'NETWORK' as const };
      }
      return { accessToken: null, reason: 'NETWORK' as const };
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const status = error.response?.status;
    const code = error.response?.data?.code;

    if (status === 401 && code === 'SESSION_REVOKED') {
      await clearRefreshToken();
      emitSessionLost('SESSION_REVOKED');
      return Promise.reject(error);
    }

    if (status === 401 && original && !original._retry) {
      original._retry = true;
      const result = await refreshMobileSession();
      if (result.accessToken) {
        original.headers.Authorization = `Bearer ${result.accessToken}`;
        return api(original);
      }
      if (result.reason !== 'NETWORK') {
        emitSessionLost(result.reason === 'SESSION_REVOKED' ? 'SESSION_REVOKED' : result.reason === 'NO_SESSION' ? 'NO_SESSION' : 'EXPIRED');
      }
    }

    return Promise.reject(error);
  }
);
