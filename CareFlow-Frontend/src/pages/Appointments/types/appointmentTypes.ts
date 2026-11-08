
export type AppointmentStatus = 1 | 2 | 3 | 4 | 5;

export const appointmentStatuses = {
  Scheduled: 1,
  Confirmed: 2,
  Completed: 3,
  Cancelled: 4,
  NoShow: 5,
} as const;

export const appointmentStatusNames: Record<
  AppointmentStatus,
  string
> = {
  1: 'Scheduled',
  2: 'Confirmed',
  3: 'Completed',
  4: 'Cancelled',
  5: 'NoShow',
};

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  specializationName: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  reason: string;
  notes: string | null;
  hasMedicalRecord: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface PagedAppointmentsResponse {
  items: Appointment[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface GetAppointmentsParams {
  patientId?: string;
  doctorId?: string;
  status?: AppointmentStatus;
  from?: string;
  to?: string;
  search?: string;
  page: number;
  pageSize: number;
}

export interface AppointmentPayload {
  patientId: string;
  doctorId: string;
  startTime: string;
  endTime: string;
  reason: string;
  notes: string | null;
}

export interface UpdateAppointmentStatusPayload {
  status: AppointmentStatus;
}

export interface AppointmentSelectOption {
  id: string;
  name: string;
}

export const getAllowedAppointmentStatuses = (
  status: AppointmentStatus,
): AppointmentStatus[] => {
  switch (status) {
    case 1:
      return [2, 4, 5];
    case 2:
      return [3, 4, 5];
    default:
      return [];
  }
};
