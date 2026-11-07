import Cookies from 'js-cookie';
import { jwtDecode } from 'jwt-decode';
import type { AuthResponse, AuthUser, JwtPayload } from '../types/authTypes';

const ACCESS_TOKEN_KEY = 'careflow_access_token';
const REFRESH_TOKEN_KEY = 'careflow_refresh_token';
const USER_KEY = 'careflow_user';

const listeners = new Set<() => void>();

const notify = () => {
  listeners.forEach((listener) => listener());
};

const cookieOptions = {
  secure: window.location.protocol === 'https:',
  sameSite: 'strict' as const,
  path: '/',
};

export const authCookies = {
  subscribe: (listener: () => void) => {
    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  },

  getAccessToken: () => Cookies.get(ACCESS_TOKEN_KEY),

  getRefreshToken: () => Cookies.get(REFRESH_TOKEN_KEY),

  getUser: (): AuthUser | null => {
    const value = Cookies.get(USER_KEY);

    if (!value) return null;

    try {
      return JSON.parse(value) as AuthUser;
    } catch {
      return null;
    }
  },

  getTokenExpiration: (): number | null => {
    const token = Cookies.get(ACCESS_TOKEN_KEY);

    if (!token) return null;

    try {
      return jwtDecode<JwtPayload>(token).exp ?? null;
    } catch {
      return null;
    }
  },

  saveSession: (response: AuthResponse) => {
    Cookies.set(ACCESS_TOKEN_KEY, response.accessToken, {
      ...cookieOptions,
      expires: 1,
    });

    Cookies.set(REFRESH_TOKEN_KEY, response.refreshToken, {
      ...cookieOptions,
      expires: 7,
    });

    Cookies.set(USER_KEY, JSON.stringify(response.user), {
      ...cookieOptions,
      expires: 7,
    });

    notify();
  },

  clearSession: () => {
    Cookies.remove(ACCESS_TOKEN_KEY, { path: '/' });
    Cookies.remove(REFRESH_TOKEN_KEY, { path: '/' });
    Cookies.remove(USER_KEY, { path: '/' });

    notify();
  },
};