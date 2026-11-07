
import { api } from '../../../api/axiosInstance';
import type {
  AdminDashboardResponse,
  DoctorDashboardResponse,
  ReceptionistDashboardResponse,
  MonthlyAppointmentsResponse,
  AppointmentStatusStatisticsResponse,
  SpecializationStatisticsResponse,
} from '../types/dashboardResponseTypes';

export const dashboardApi = {
  getAdminDashboard: async (): Promise<AdminDashboardResponse> => {
    const { data } = await api.get<AdminDashboardResponse>(
      '/dashboard/admin',
    );

    return data;
  },

  getDoctorDashboard: async (): Promise<DoctorDashboardResponse> => {
    const { data } = await api.get<DoctorDashboardResponse>(
      '/dashboard/doctor',
    );

    return data;
  },

  getReceptionistDashboard:
    async (): Promise<ReceptionistDashboardResponse> => {
      const { data } =
        await api.get<ReceptionistDashboardResponse>(
          '/dashboard/receptionist',
        );

      return data;
    },

  getAppointmentsChart: async (
    year: number,
  ): Promise<MonthlyAppointmentsResponse[]> => {
    const { data } = await api.get<MonthlyAppointmentsResponse[]>(
      '/dashboard/appointments-chart',
      {
        params: { year },
      },
    );

    return data;
  },

  getAppointmentStatuses:
    async (): Promise<AppointmentStatusStatisticsResponse[]> => {
      const { data } = await api.get<
        AppointmentStatusStatisticsResponse[]
      >('/dashboard/appointment-statuses');

      return data;
    },

  getSpecializations:
    async (): Promise<SpecializationStatisticsResponse[]> => {
      const { data } = await api.get<
        SpecializationStatisticsResponse[]
      >('/dashboard/specializations');

      return data;
    },
};
