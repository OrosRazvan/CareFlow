
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { patientsApi } from '../api/patientsApi';
import type {
  GetPatientsParams,
  PatientPayload,
} from '../types/patientTypes';

export const patientKeys = {
  all: ['patients'] as const,
  list: (params: GetPatientsParams) =>
    ['patients', 'list', params] as const,
  detail: (id: string) => ['patients', 'detail', id] as const,
};

export const usePatients = (params: GetPatientsParams) =>
  useQuery({
    queryKey: patientKeys.list(params),
    queryFn: () => patientsApi.getAll(params),
    placeholderData: (previous) => previous,
    staleTime: 30_000,
  });

export const usePatient = (id: string | null) =>
  useQuery({
    queryKey: patientKeys.detail(id ?? ''),
    queryFn: () => patientsApi.getById(id!),
    enabled: Boolean(id),
  });

export const useCreatePatient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: PatientPayload) =>
      patientsApi.create(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: patientKeys.all,
      });
      await queryClient.invalidateQueries({
        queryKey: ['dashboard'],
      });
    },
  });
};

export const useUpdatePatient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: patientsApi.update,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: patientKeys.all,
      });
      await queryClient.invalidateQueries({
        queryKey: ['dashboard'],
      });
    },
  });
};

export const useDeletePatient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: patientsApi.delete,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: patientKeys.all,
      });
      await queryClient.invalidateQueries({
        queryKey: ['dashboard'],
      });
    },
  });
};
