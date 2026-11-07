import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { usersApi } from '../api/usersApi';

import type {
  CreateUserPayload,
  GetUsersParams,
  UpdateUserPayload,
  UpdateUserRolePayload,
  UpdateUserStatusPayload,
} from '../types/userTypes';

export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (params: GetUsersParams) =>
    [...userKeys.lists(), params] as const,
  detail: (id: string) =>
    [...userKeys.all, 'detail', id] as const,
};

const useInvalidateUsers = () => {
  const queryClient = useQueryClient();

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: userKeys.all,
      }),
      queryClient.invalidateQueries({
        queryKey: ['dashboard'],
      }),
    ]);
  };
};

export const useUsers = (params: GetUsersParams) =>
  useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => usersApi.getAll(params),
    placeholderData: (previous) => previous,
  });

export const useUserDetails = (id: string | null) =>
  useQuery({
    queryKey: userKeys.detail(id ?? ''),
    queryFn: () => usersApi.getById(id!),
    enabled: Boolean(id),
  });

export const useCreateUser = () => {
  const invalidate = useInvalidateUsers();

  return useMutation({
    mutationFn: (payload: CreateUserPayload) =>
      usersApi.create(payload),
    onSuccess: invalidate,
  });
};

export const useUpdateUser = () => {
  const invalidate = useInvalidateUsers();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateUserPayload;
    }) => usersApi.update(id, payload),
    onSuccess: invalidate,
  });
};

export const useUpdateUserRole = () => {
  const invalidate = useInvalidateUsers();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateUserRolePayload;
    }) => usersApi.updateRole(id, payload),
    onSuccess: invalidate,
  });
};

export const useUpdateUserStatus = () => {
  const invalidate = useInvalidateUsers();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateUserStatusPayload;
    }) => usersApi.updateStatus(id, payload),
    onSuccess: invalidate,
  });
};

export const useDeleteUser = () => {
  const invalidate = useInvalidateUsers();

  return useMutation({
    mutationFn: usersApi.delete,
    onSuccess: invalidate,
  });
};