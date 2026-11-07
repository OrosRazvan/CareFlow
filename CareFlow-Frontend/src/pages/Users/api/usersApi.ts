import { api } from '../../../api/axiosInstance';

import type {
  CreateUserPayload,
  GetUsersParams,
  ManagedUser,
  PagedUsersResponse,
  UpdateUserPayload,
  UpdateUserRolePayload,
  UpdateUserStatusPayload,
} from '../types/userTypes';

export const usersApi = {
  getAll: async (params: GetUsersParams) => {
    const { data } = await api.get<PagedUsersResponse>(
      '/users',
      { params },
    );

    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<ManagedUser>(
      `/users/${id}`,
    );

    return data;
  },

  getMe: async () => {
    const { data } = await api.get<ManagedUser>(
      '/users/me',
    );

    return data;
  },

  create: async (payload: CreateUserPayload) => {
    const { data } = await api.post<ManagedUser>(
      '/users',
      payload,
    );

    return data;
  },

  update: async (
    id: string,
    payload: UpdateUserPayload,
  ) => {
    const { data } = await api.put<ManagedUser>(
      `/users/${id}`,
      payload,
    );

    return data;
  },

  updateRole: async (
    id: string,
    payload: UpdateUserRolePayload,
  ) => {
    const { data } = await api.put<ManagedUser>(
      `/users/${id}/role`,
      payload,
    );

    return data;
  },

  updateStatus: async (
    id: string,
    payload: UpdateUserStatusPayload,
  ) => {
    const { data } = await api.put<ManagedUser>(
      `/users/${id}/status`,
      payload,
    );

    return data;
  },

  delete: async (id: string) => {
    await api.delete(`/users/${id}`);
  },
};