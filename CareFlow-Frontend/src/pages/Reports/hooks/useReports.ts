import { useQuery } from '@tanstack/react-query';

import { reportsApi } from '../api/reportsApi';

export const reportKeys = {
  all: ['database-reports'] as const,
  doctorActivity: (doctorId: string, year: number) =>
    [...reportKeys.all, 'doctor-activity', doctorId, year] as const,
  patientPrescriptions: (patientId: string) =>
    [...reportKeys.all, 'patient-prescriptions', patientId] as const,
  patientAge: (patientId: string) =>
    [...reportKeys.all, 'patient-age', patientId] as const,
  patientAppointments: (patientId: string) =>
    [...reportKeys.all, 'patient-appointments', patientId] as const,
  doctorAppointments: (doctorId: string) =>
    [...reportKeys.all, 'doctor-appointments', doctorId] as const,
};

export const useDoctorActivityReport = (
  doctorId: string,
  year: number,
) =>
  useQuery({
    queryKey: reportKeys.doctorActivity(doctorId, year),
    queryFn: () => reportsApi.getDoctorActivity(doctorId, year),
    enabled: Boolean(doctorId) && year >= 2000 && year <= 2100,
  });

export const usePatientPrescriptionsReport = (
  patientId: string,
) =>
  useQuery({
    queryKey: reportKeys.patientPrescriptions(patientId),
    queryFn: () => reportsApi.getPatientPrescriptions(patientId),
    enabled: Boolean(patientId),
  });

export const usePatientAgeReport = (patientId: string) =>
  useQuery({
    queryKey: reportKeys.patientAge(patientId),
    queryFn: () => reportsApi.getPatientAge(patientId),
    enabled: Boolean(patientId),
  });

export const usePatientAppointmentsReport = (
  patientId: string,
) =>
  useQuery({
    queryKey: reportKeys.patientAppointments(patientId),
    queryFn: () => reportsApi.getPatientAppointmentsCount(patientId),
    enabled: Boolean(patientId),
  });

export const useDoctorAppointmentsReport = (
  doctorId: string,
) =>
  useQuery({
    queryKey: reportKeys.doctorAppointments(doctorId),
    queryFn: () => reportsApi.getDoctorAppointmentsCount(doctorId),
    enabled: Boolean(doctorId),
  });

export const useReportPatients = (
  page: number,
  search: string,
) =>
  useQuery({
    queryKey: ['report-options', 'patients', page, search],
    queryFn: () => reportsApi.getPatients(page, search),
    placeholderData: (previous) => previous,
  });

export const useReportDoctors = (
  page: number,
  search: string,
) =>
  useQuery({
    queryKey: ['report-options', 'doctors', page, search],
    queryFn: () => reportsApi.getDoctors(page, search),
    placeholderData: (previous) => previous,
  });