
export interface AdminDashboardResponse {
  totalUsers: number;
  activeUsers: number;
  totalPatients: number;
  activePatients: number;
  totalDoctors: number;
  activeDoctors: number;
  totalSpecializations: number;
  totalAppointments: number;
  todayAppointments: number;
  upcomingAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  totalMedicalRecords: number;
  totalPrescriptions: number;
}

export interface DoctorDashboardResponse {
  doctorId: string;
  doctorName: string;
  todayAppointments: number;
  upcomingAppointments: number;
  confirmedAppointments: number;
  completedAppointments: number;
  totalPatients: number;
  totalMedicalRecords: number;
  totalPrescriptions: number;
}

export interface ReceptionistDashboardResponse {
  todayAppointments: number;
  upcomingAppointments: number;
  scheduledAppointments: number;
  confirmedAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  activePatients: number;
  activeDoctors: number;
}

export interface MonthlyAppointmentsResponse {
  year: number;
  month: number;
  monthName: string;
  totalAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
}

export interface AppointmentStatusStatisticsResponse {
  status: number;
  statusName: string;
  count: number;
  percentage: number;
}

export interface SpecializationStatisticsResponse {
  specializationId: string;
  specializationName: string;
  doctorsCount: number;
  activeDoctorsCount: number;
  appointmentsCount: number;
}
