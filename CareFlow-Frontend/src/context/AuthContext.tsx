import {
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { authCookies } from '../lib/authCookies';
import { refreshSession } from '../api/axiosInstance';
import type { AuthUser } from '../types/authTypes';
import { AuthContext } from '../hooks/useAuth';

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const syncSession = () => {
      if (!active) return;

      const currentUser = authCookies.getUser();
      const hasToken = Boolean(authCookies.getAccessToken());

      setUser(hasToken ? currentUser : null);
    };

    const unsubscribe = authCookies.subscribe(syncSession);

    const initialize = async () => {
      const accessToken = authCookies.getAccessToken();
      const refreshToken = authCookies.getRefreshToken();
      const expiration = authCookies.getTokenExpiration();
      const isValid =
        Boolean(accessToken) &&
        Boolean(expiration) &&
        expiration! * 1000 > Date.now() + 10000;

      if (isValid) {
        syncSession();
      } else if (refreshToken) {
        try {
          await refreshSession();
          syncSession();
        } catch {
          if (active) setUser(null);
        }
      } else {
        authCookies.clearSession();
      }

      if (active) setIsLoading(false);
    };

    void initialize();

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(
          user && authCookies.getAccessToken(),
        ),
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};