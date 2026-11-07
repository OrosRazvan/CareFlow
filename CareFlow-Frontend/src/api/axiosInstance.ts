import axios, {
  AxiosError,
  AxiosHeaders,
  type InternalAxiosRequestConfig,
} from 'axios';
import { authCookies } from '../lib/authCookies';
import type { AuthResponse } from '../types/authTypes';

const baseURL = import.meta.env.VITE_API_BASE_URL;

export const publicApi = axios.create({
  baseURL,
  timeout: 15000,
});

export const api = axios.create({
  baseURL,
  timeout: 15000,
});

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let refreshPromise: Promise<string> | null = null;

export const refreshSession = async (): Promise<string> => {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = authCookies.getRefreshToken();

    if (!refreshToken) {
      throw new Error('No refresh token available.');
    }

    const { data } = await publicApi.post<AuthResponse>(
      '/auth/refresh',
      { refreshToken },
    );

    authCookies.saveSession(data);

    return data.accessToken;
  })();

  try {
    return await refreshPromise;
  } catch (error) {
    authCookies.clearSession();
    throw error;
  } finally {
    refreshPromise = null;
  }
};

api.interceptors.request.use((config) => {
  const token = authCookies.getAccessToken();

  if (token) {
    config.headers = AxiosHeaders.from(config.headers);
    config.headers.set('Authorization', `Bearer ${token}`);
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryConfig | undefined;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes('/auth/refresh')
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    if (!authCookies.getRefreshToken()) {
      authCookies.clearSession();
      return Promise.reject(error);
    }

    try {
      const token = await refreshSession();

      originalRequest.headers = AxiosHeaders.from(
        originalRequest.headers,
      );

      originalRequest.headers.set(
        'Authorization',
        `Bearer ${token}`,
      );

      return api(originalRequest);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  },
);