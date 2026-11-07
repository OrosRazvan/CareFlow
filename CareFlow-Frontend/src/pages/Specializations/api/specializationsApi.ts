import { api } from '../../../api/axiosInstance';
import type {
  GetSpecializationsParams,
  PagedSpecializationsResponse,
  Specialization,
  SpecializationPayload,
} from '../types/specializationTypes';

export const specializationsApi = {
  getAll: async (params: GetSpecializationsParams) => {
    const { data } =
      await api.get<PagedSpecializationsResponse>(
        '/specializations',
        { params },
      );

    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<Specialization>(
      `/specializations/${id}`,
    );

    return data;
  },

  create: async (payload: SpecializationPayload) => {
    const { data } = await api.post<Specialization>(
      '/specializations',
      payload,
    );

    return data;
  },

  update: async (
    id: string,
    payload: SpecializationPayload,
  ) => {
    const { data } = await api.put<Specialization>(
      `/specializations/${id}`,
      payload,
    );

    return data;
  },

  delete: async (id: string) => {
    await api.delete(`/specializations/${id}`);
  },
};