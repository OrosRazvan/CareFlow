
import { api } from '../../../api/axiosInstance';

import type {
  CreateMedicalRecordPayload,
  GetMedicalRecordsParams,
  MedicalRecord,
  PagedMedicalRecordsResponse,
  UpdateMedicalRecordPayload,
} from '../types/medicalRecordTypes';

export const medicalRecordsApi = {
  getAll: async (params: GetMedicalRecordsParams) => {
    const { data } =
      await api.get<PagedMedicalRecordsResponse>(
        '/medical-records',
        { params },
      );

    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<MedicalRecord>(
      `/medical-records/${id}`,
    );

    return data;
  },

  getByPatient: async (
    patientId: string,
    params: GetMedicalRecordsParams,
  ) => {
    const { data } =
      await api.get<PagedMedicalRecordsResponse>(
        `/medical-records/patient/${patientId}`,
        { params },
      );

    return data;
  },

  getByDoctor: async (
    doctorId: string,
    params: GetMedicalRecordsParams,
  ) => {
    const { data } =
      await api.get<PagedMedicalRecordsResponse>(
        `/medical-records/doctor/${doctorId}`,
        { params },
      );

    return data;
  },

  create: async (payload: CreateMedicalRecordPayload) => {
    const { data } = await api.post<MedicalRecord>(
      '/medical-records',
      payload,
    );

    return data;
  },

  update: async (
    id: string,
    payload: UpdateMedicalRecordPayload,
  ) => {
    const { data } = await api.put<MedicalRecord>(
      `/medical-records/${id}`,
      payload,
    );

    return data;
  },

  delete: async (id: string) => {
    await api.delete(`/medical-records/${id}`);
  },
};
