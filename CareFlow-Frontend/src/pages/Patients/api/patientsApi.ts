
import { api } from '../../../api/axiosInstance';
import type {
  GetPatientsParams,
  PagedPatientsResponse,
  Patient,
  PatientPayload,
} from '../types/patientTypes';

export const patientsApi = {
  getAll: async (
    params: GetPatientsParams,
  ): Promise<PagedPatientsResponse> => {
    const { data } = await api.get<PagedPatientsResponse>(
      '/patients',
      {
        params: {
          Search: params.search || undefined,
          IsActive: params.isActive,
          Page: params.page,
          PageSize: params.pageSize,
        },
      },
    );

    return data;
  },

  getById: async (id: string): Promise<Patient> => {
    const { data } = await api.get<Patient>(`/patients/${id}`);
    return data;
  },

  create: async (payload: PatientPayload): Promise<Patient> => {
    const { data } = await api.post<Patient>(
      '/patients',
      payload,
    );
    return data;
  },

  update: async ({
    id,
    payload,
  }: {
    id: string;
    payload: PatientPayload;
  }): Promise<Patient> => {
    const { data } = await api.put<Patient>(
      `/patients/${id}`,
      payload,
    );
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/patients/${id}`);
  },
};
