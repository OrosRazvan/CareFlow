export type ManagedUserRole = 'Admin' | 'Doctor' | 'Receptionist';

export type UserRoleValue = 1 | 2 | 3;

export interface ManagedUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: ManagedUserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface PagedUsersResponse {
  items: ManagedUser[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface GetUsersParams {
  search?: string;
  role?: UserRoleValue;
  isActive?: boolean;
  page: number;
  pageSize: number;
}

export interface CreateUserPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: UserRoleValue;
  isActive: boolean;
}

export interface UpdateUserPayload {
  firstName: string;
  lastName: string;
  email: string;
}

export interface UpdateUserRolePayload {
  role: UserRoleValue;
}

export interface UpdateUserStatusPayload {
  isActive: boolean;
}

export const userRoleValues: Record<
  ManagedUserRole,
  UserRoleValue
> = {
  Admin: 1,
  Doctor: 2,
  Receptionist: 3,
};