
import { api } from '../../../api/axiosInstance';

import type {
  Appointment,
  AppointmentPayload,
  GetAppointmentsParams,
  PagedAppointmentsResponse,
  UpdateAppointmentStatusPayload,
} from '../types/appointmentTypes';

export const appointmentsApi = {
  getAll: async (params: GetAppointmentsParams) => {
    const { data } =
      await api.get<PagedAppointmentsResponse>(
        '/appointments',
        { params },
      );

    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<Appointment>(
      `/appointments/${id}`,
    );

    return data;
  },

  getByDoctor: async (
    doctorId: string,
    params: GetAppointmentsParams,
  ) => {
    const { data } =
      await api.get<PagedAppointmentsResponse>(
        `/appointments/doctor/${doctorId}`,
        { params },
      );

    return data;
  },

  getByPatient: async (
    patientId: string,
    params: GetAppointmentsParams,
  ) => {
    const { data } =
      await api.get<PagedAppointmentsResponse>(
        `/appointments/patient/${patientId}`,
        { params },
      );

    return data;
  },

  create: async (payload: AppointmentPayload) => {
    const { data } = await api.post<Appointment>(
      '/appointments',
      payload,
    );

    return data;
  },

  update: async (
    id: string,
    payload: AppointmentPayload,
  ) => {
    const { data } = await api.put<Appointment>(
      `/appointments/${id}`,
      payload,
    );

    return data;
  },

  updateStatus: async (
    id: string,
    payload: UpdateAppointmentStatusPayload,
  ) => {
    const { data } = await api.put<Appointment>(
      `/appointments/${id}/status`,
      payload,
    );

    return data;
  },

  delete: async (id: string) => {
    await api.delete(`/appointments/${id}`);
  },
};
