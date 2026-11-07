
import { api } from '../../../api/axiosInstance';
import type {
  Doctor,
  DoctorPayload,
  GetDoctorsParams,
  PagedDoctorsResponse,
  SpecializationOption,
} from '../types/doctorTypes';

export const doctorsApi = {
  getAll: async (params: GetDoctorsParams) => {
    const { data } = await api.get<PagedDoctorsResponse>(
      '/doctors',
      { params },
    );

    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<Doctor>(
      `/doctors/${id}`,
    );

    return data;
  },

  getBySpecialization: async (
    specializationId: string,
    params: GetDoctorsParams,
  ) => {
    const { data } = await api.get<PagedDoctorsResponse>(
      `/doctors/specialization/${specializationId}`,
      { params },
    );

    return data;
  },

  create: async (payload: DoctorPayload) => {
    const { data } = await api.post<Doctor>(
      '/doctors',
      payload,
    );

    return data;
  },

  update: async (id: string, payload: DoctorPayload) => {
    const { data } = await api.put<Doctor>(
      `/doctors/${id}`,
      payload,
    );

    return data;
  },

  delete: async (id: string) => {
    await api.delete(`/doctors/${id}`);
  },

  getSpecializations: async () => {
    const { data } = await api.get<
      SpecializationOption[] | {
        items: SpecializationOption[];
      }
    >('/specializations');

    return Array.isArray(data) ? data : data.items;
  },
};
