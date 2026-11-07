
import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../api/dashboardApi';

export const useAdminDashboard = (enabled = true) =>
  useQuery({
    queryKey: ['dashboard', 'admin'],
    queryFn: dashboardApi.getAdminDashboard,
    enabled,
    staleTime: 60_000,
  });

export const useDoctorDashboard = (enabled = true) =>
  useQuery({
    queryKey: ['dashboard', 'doctor'],
    queryFn: dashboardApi.getDoctorDashboard,
    enabled,
    staleTime: 60_000,
  });

export const useReceptionistDashboard = (enabled = true) =>
  useQuery({
    queryKey: ['dashboard', 'receptionist'],
    queryFn: dashboardApi.getReceptionistDashboard,
    enabled,
    staleTime: 60_000,
  });

export const useAppointmentsChart = (
  year: number,
  enabled = true,
) =>
  useQuery({
    queryKey: ['dashboard', 'appointments-chart', year],
    queryFn: () => dashboardApi.getAppointmentsChart(year),
    enabled,
    staleTime: 60_000,
  });

export const useAppointmentStatuses = (enabled = true) =>
  useQuery({
    queryKey: ['dashboard', 'appointment-statuses'],
    queryFn: dashboardApi.getAppointmentStatuses,
    enabled,
    staleTime: 60_000,
  });

export const useSpecializationStatistics = (enabled = true) =>
  useQuery({
    queryKey: ['dashboard', 'specializations'],
    queryFn: dashboardApi.getSpecializations,
    enabled,
    staleTime: 60_000,
  });
