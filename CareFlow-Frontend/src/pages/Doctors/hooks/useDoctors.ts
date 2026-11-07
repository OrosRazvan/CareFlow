
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { doctorsApi } from '../api/doctorsApi';
import type {
  DoctorPayload,
  GetDoctorsParams,
} from '../types/doctorTypes';

export const useDoctors = (params: GetDoctorsParams) =>
  useQuery({
    queryKey: ['doctors', params],
    queryFn: () => doctorsApi.getAll(params),
    placeholderData: (previous) => previous,
  });

export const useDoctor = (id: string | null) =>
  useQuery({
    queryKey: ['doctors', 'detail', id],
    queryFn: () => doctorsApi.getById(id!),
    enabled: Boolean(id),
  });

export const useSpecializations = () =>
  useQuery({
    queryKey: ['specializations', 'options'],
    queryFn: doctorsApi.getSpecializations,
    staleTime: 60_000,
  });

export const useCreateDoctor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: doctorsApi.create,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['doctors'],
      });
      await queryClient.invalidateQueries({
        queryKey: ['dashboard'],
      });
    },
  });
};

export const useUpdateDoctor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: DoctorPayload;
    }) => doctorsApi.update(id, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['doctors'],
      });
      await queryClient.invalidateQueries({
        queryKey: ['dashboard'],
      });
    },
  });
};

export const useDeleteDoctor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: doctorsApi.delete,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['doctors'],
      });
      await queryClient.invalidateQueries({
        queryKey: ['dashboard'],
      });
    },
  });
};
