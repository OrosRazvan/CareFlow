import { api } from '../../../api/axiosInstance';

import type {
  DoctorActivityReport,
  DoctorAppointmentsCountReport,
  PatientAgeReport,
  PatientAppointmentsCountReport,
  PatientPrescriptionReport,
  PagedReportOptions,
  ReportDoctorOption,
  ReportPatientOption,
} from '../types/reportTypes';

export const reportsApi = {
  getDoctorActivity: async (doctorId: string, year: number) => {
    const { data } = await api.get<DoctorActivityReport[]>(
      `/database-reports/doctor/${doctorId}/activity`,
      { params: { year } },
    );

    return data;
  },

  getPatientPrescriptions: async (patientId: string) => {
    const { data } = await api.get<PatientPrescriptionReport[]>(
      `/database-reports/patient/${patientId}/prescriptions`,
    );

    return data;
  },

  getPatientAge: async (patientId: string) => {
    const { data } = await api.get<PatientAgeReport>(
      `/database-reports/patient/${patientId}/age`,
    );

    return data;
  },

  getPatientAppointmentsCount: async (patientId: string) => {
    const { data } =
      await api.get<PatientAppointmentsCountReport>(
        `/database-reports/patient/${patientId}/appointments-count`,
      );

    return data;
  },

  getDoctorAppointmentsCount: async (doctorId: string) => {
    const { data } =
      await api.get<DoctorAppointmentsCountReport>(
        `/database-reports/doctor/${doctorId}/appointments-count`,
      );

    return data;
  },

  getPatients: async (page: number, search?: string) => {
    const { data } = await api.get<
      PagedReportOptions<ReportPatientOption>
    >('/patients', {
      params: {
        page,
        pageSize: 100,
        ...(search ? { search } : {}),
      },
    });

    return data;
  },

  getDoctors: async (page: number, search?: string) => {
    const { data } = await api.get<
      PagedReportOptions<ReportDoctorOption>
    >('/doctors', {
      params: {
        page,
        pageSize: 100,
        ...(search ? { search } : {}),
      },
    });

    return data;
  },
};