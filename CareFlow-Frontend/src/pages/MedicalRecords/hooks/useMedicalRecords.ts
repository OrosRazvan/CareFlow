
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { medicalRecordsApi } from '../api/medicalRecordsApi';

import type {
  CreateMedicalRecordPayload,
  GetMedicalRecordsParams,
  UpdateMedicalRecordPayload,
} from '../types/medicalRecordTypes';

export const medicalRecordKeys = {
  all: ['medical-records'] as const,
  lists: () => [...medicalRecordKeys.all, 'list'] as const,
  list: (params: GetMedicalRecordsParams) =>
    [...medicalRecordKeys.lists(), params] as const,
  detail: (id: string) =>
    [...medicalRecordKeys.all, 'detail', id] as const,
};

const useInvalidateMedicalRecords = () => {
  const queryClient = useQueryClient();

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: medicalRecordKeys.all,
      }),
      queryClient.invalidateQueries({
        queryKey: ['appointments'],
      }),
      queryClient.invalidateQueries({
        queryKey: ['patients'],
      }),
      queryClient.invalidateQueries({
        queryKey: ['doctors'],
      }),
      queryClient.invalidateQueries({
        queryKey: ['dashboard'],
      }),
    ]);
  };
};

export const useMedicalRecords = (
  params: GetMedicalRecordsParams,
) =>
  useQuery({
    queryKey: medicalRecordKeys.list(params),
    queryFn: () => medicalRecordsApi.getAll(params),
    placeholderData: (previous) => previous,
  });

export const useMedicalRecord = (id: string | null) =>
  useQuery({
    queryKey: medicalRecordKeys.detail(id ?? ''),
    queryFn: () => medicalRecordsApi.getById(id!),
    enabled: Boolean(id),
  });

export const useCreateMedicalRecord = () => {
  const invalidate = useInvalidateMedicalRecords();

  return useMutation({
    mutationFn: (payload: CreateMedicalRecordPayload) =>
      medicalRecordsApi.create(payload),
    onSuccess: invalidate,
  });
};

export const useUpdateMedicalRecord = () => {
  const invalidate = useInvalidateMedicalRecords();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateMedicalRecordPayload;
    }) => medicalRecordsApi.update(id, payload),
    onSuccess: invalidate,
  });
};

export const useDeleteMedicalRecord = () => {
  const invalidate = useInvalidateMedicalRecords();

  return useMutation({
    mutationFn: medicalRecordsApi.delete,
    onSuccess: invalidate,
  });
};
