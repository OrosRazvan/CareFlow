
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { appointmentsApi } from '../api/appointmentsApi';

import type {
  AppointmentPayload,
  GetAppointmentsParams,
  UpdateAppointmentStatusPayload,
} from '../types/appointmentTypes';

export const appointmentKeys = {
  all: ['appointments'] as const,
  lists: () => [...appointmentKeys.all, 'list'] as const,
  list: (params: GetAppointmentsParams) =>
    [...appointmentKeys.lists(), params] as const,
  detail: (id: string) =>
    [...appointmentKeys.all, 'detail', id] as const,
};

const useInvalidateAppointments = () => {
  const queryClient = useQueryClient();

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: appointmentKeys.all,
      }),
      queryClient.invalidateQueries({
        queryKey: ['dashboard'],
      }),
      queryClient.invalidateQueries({
        queryKey: ['doctors'],
      }),
      queryClient.invalidateQueries({
        queryKey: ['patients'],
      }),
    ]);
  };
};

export const useAppointments = (
  params: GetAppointmentsParams,
) =>
  useQuery({
    queryKey: appointmentKeys.list(params),
    queryFn: () => appointmentsApi.getAll(params),
    placeholderData: (previous) => previous,
  });

export const useAppointmentDetails = (
  id: string | null,
) =>
  useQuery({
    queryKey: appointmentKeys.detail(id ?? ''),
    queryFn: () => appointmentsApi.getById(id!),
    enabled: Boolean(id),
  });

export const useCreateAppointment = () => {
  const invalidate = useInvalidateAppointments();

  return useMutation({
    mutationFn: (payload: AppointmentPayload) =>
      appointmentsApi.create(payload),
    onSuccess: invalidate,
  });
};

export const useUpdateAppointment = () => {
  const invalidate = useInvalidateAppointments();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: AppointmentPayload;
    }) => appointmentsApi.update(id, payload),
    onSuccess: invalidate,
  });
};

export const useUpdateAppointmentStatus = () => {
  const invalidate = useInvalidateAppointments();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateAppointmentStatusPayload;
    }) => appointmentsApi.updateStatus(id, payload),
    onSuccess: invalidate,
  });
};

export const useDeleteAppointment = () => {
  const invalidate = useInvalidateAppointments();

  return useMutation({
    mutationFn: appointmentsApi.delete,
    onSuccess: invalidate,
  });
};
