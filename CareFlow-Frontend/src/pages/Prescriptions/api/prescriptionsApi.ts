
import { api } from '../../../api/axiosInstance';

import type {
  CreatePrescriptionPayload,
  GetPrescriptionsParams,
  PagedPrescriptionsResponse,
  Prescription,
  UpdatePrescriptionPayload,
} from '../types/prescriptionTypes';

export const prescriptionsApi = {
  getAll: async (params: GetPrescriptionsParams) => {
    const { data } = await api.get<PagedPrescriptionsResponse>(
      '/prescriptions',
      { params },
    );

    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<Prescription>(
      `/prescriptions/${id}`,
    );

    return data;
  },

  getByMedicalRecord: async (
    medicalRecordId: string,
    params: Omit<GetPrescriptionsParams, 'medicalRecordId'>,
  ) => {
    const { data } = await api.get<PagedPrescriptionsResponse>(
      `/prescriptions/medical-record/${medicalRecordId}`,
      { params },
    );

    return data;
  },

  create: async (payload: CreatePrescriptionPayload) => {
    const { data } = await api.post<Prescription>(
      '/prescriptions',
      payload,
    );

    return data;
  },

  update: async (
    id: string,
    payload: UpdatePrescriptionPayload,
  ) => {
    const { data } = await api.put<Prescription>(
      `/prescriptions/${id}`,
      payload,
    );

    return data;
  },

  delete: async (id: string) => {
    await api.delete(`/prescriptions/${id}`);
  },
};
