
export interface MedicalRecord {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  appointmentId: string | null;
  consultationDate: string;
  symptoms: string;
  diagnosis: string;
  treatment: string | null;
  notes: string | null;
  recommendations: string | null;
  prescriptionsCount: number;
  createdAt: string;
  updatedAt: string | null;
}

export interface PagedMedicalRecordsResponse {
  items: MedicalRecord[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface GetMedicalRecordsParams {
  patientId?: string;
  doctorId?: string;
  from?: string;
  to?: string;
  search?: string;
  page: number;
  pageSize: number;
}

export interface CreateMedicalRecordPayload {
  patientId: string;
  appointmentId: string | null;
  consultationDate: string;
  symptoms: string;
  diagnosis: string;
  treatment: string | null;
  notes: string | null;
  recommendations: string | null;
}

export type UpdateMedicalRecordPayload = Omit<
  CreateMedicalRecordPayload,
  'patientId' | 'appointmentId'
>;

export interface MedicalRecordPatientOption {
  id: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
}

export interface MedicalRecordAppointmentOption {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  specializationName: string;
  startTime: string;
  endTime: string;
  status: number;
  reason: string;
  notes: string | null;
  hasMedicalRecord: boolean;
  createdAt: string;
  updatedAt: string | null;
}
