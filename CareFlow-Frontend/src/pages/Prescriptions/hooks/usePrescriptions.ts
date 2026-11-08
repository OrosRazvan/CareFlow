
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { prescriptionsApi } from '../api/prescriptionsApi';

import type {
  CreatePrescriptionPayload,
  GetPrescriptionsParams,
  UpdatePrescriptionPayload,
} from '../types/prescriptionTypes';

export const prescriptionKeys = {
  all: ['prescriptions'] as const,
  lists: () => [...prescriptionKeys.all, 'list'] as const,
  list: (params: GetPrescriptionsParams) =>
    [...prescriptionKeys.lists(), params] as const,
  detail: (id: string) =>
    [...prescriptionKeys.all, 'detail', id] as const,
};

const useInvalidatePrescriptions = () => {
  const queryClient = useQueryClient();

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: prescriptionKeys.all,
      }),
      queryClient.invalidateQueries({
        queryKey: ['medical-records'],
      }),
      queryClient.invalidateQueries({
        queryKey: ['dashboard'],
      }),
    ]);
  };
};

export const usePrescriptions = (
  params: GetPrescriptionsParams,
) =>
  useQuery({
    queryKey: prescriptionKeys.list(params),
    queryFn: () => prescriptionsApi.getAll(params),
    placeholderData: (previous) => previous,
  });

export const usePrescriptionDetails = (
  id: string | null,
) =>
  useQuery({
    queryKey: prescriptionKeys.detail(id ?? ''),
    queryFn: () => prescriptionsApi.getById(id!),
    enabled: Boolean(id),
  });

export const useCreatePrescription = () => {
  const invalidate = useInvalidatePrescriptions();

  return useMutation({
    mutationFn: (payload: CreatePrescriptionPayload) =>
      prescriptionsApi.create(payload),
    onSuccess: invalidate,
  });
};

export const useUpdatePrescription = () => {
  const invalidate = useInvalidatePrescriptions();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdatePrescriptionPayload;
    }) => prescriptionsApi.update(id, payload),
    onSuccess: invalidate,
  });
};

export const useDeletePrescription = () => {
  const invalidate = useInvalidatePrescriptions();

  return useMutation({
    mutationFn: prescriptionsApi.delete,
    onSuccess: invalidate,
  });
};
