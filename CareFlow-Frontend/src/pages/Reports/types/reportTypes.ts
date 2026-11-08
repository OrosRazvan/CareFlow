export interface DoctorActivityReport {
  doctorId: string;
  reportYear: number;
  reportMonth: number;
  totalAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  medicalRecordsCount: number;
}

export interface PatientPrescriptionReport {
  prescriptionId: string;
  medicalRecordId: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  durationDays: number | null;
  instructions: string | null;
  consultationDate: string;
  doctorName: string;
}

export interface PatientAgeReport {
  patientId: string;
  age: number | null;
}

export interface PatientAppointmentsCountReport {
  patientId: string;
  appointmentsCount: number;
}

export interface DoctorAppointmentsCountReport {
  doctorId: string;
  appointmentsCount: number;
}

export interface ReportPatientOption {
  id: string;
  firstName: string;
  lastName: string;
}

export interface ReportDoctorOption {
  id: string;
  firstName: string;
  lastName: string;
}

export interface PagedReportOptions<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export type ReportType =
  | 'doctorActivity'
  | 'patientPrescriptions'
  | 'patientStatistics'
  | 'doctorStatistics';