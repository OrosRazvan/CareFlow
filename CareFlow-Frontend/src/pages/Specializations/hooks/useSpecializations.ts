import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { specializationsApi } from '../api/specializationsApi';
import type {
  GetSpecializationsParams,
  SpecializationPayload,
} from '../types/specializationTypes';

export const specializationKeys = {
  all: ['specializations'] as const,
  lists: () => [...specializationKeys.all, 'list'] as const,
  list: (params: GetSpecializationsParams) =>
    [...specializationKeys.lists(), params] as const,
  detail: (id: string) =>
    [...specializationKeys.all, 'detail', id] as const,
};

export const useSpecializations = (
  params: GetSpecializationsParams,
) =>
  useQuery({
    queryKey: specializationKeys.list(params),
    queryFn: () => specializationsApi.getAll(params),
    placeholderData: (previous) => previous,
  });

export const useSpecialization = (id: string | null) =>
  useQuery({
    queryKey: specializationKeys.detail(id ?? ''),
    queryFn: () => specializationsApi.getById(id!),
    enabled: Boolean(id),
  });

export const useCreateSpecialization = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SpecializationPayload) =>
      specializationsApi.create(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: specializationKeys.all,
      }),
  });
};

export const useUpdateSpecialization = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: SpecializationPayload;
    }) => specializationsApi.update(id, payload),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: specializationKeys.all,
      }),
  });
};

export const useDeleteSpecialization = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: specializationsApi.delete,
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: specializationKeys.all,
      }),
  });
};