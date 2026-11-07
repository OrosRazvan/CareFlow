export type UserRole = 'Admin' | 'Doctor' | 'Receptionist';

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: string;
  user: AuthUser;
}

export interface JwtPayload {
  exp?: number;
  sub?: string;
  email?: string;
  role?: string;
}