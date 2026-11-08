
export interface Prescription {
  id: string;
  medicalRecordId: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  consultationDate: string;
  diagnosis: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  durationDays: number | null;
  instructions: string | null;
  createdAt: string;
}

export interface PagedPrescriptionsResponse {
  items: Prescription[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface GetPrescriptionsParams {
  medicalRecordId?: string;
  patientId?: string;
  doctorId?: string;
  search?: string;
  page: number;
  pageSize: number;
}

export interface CreatePrescriptionPayload {
  medicalRecordId: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  durationDays: number | null;
  instructions: string | null;
}

export type UpdatePrescriptionPayload = Omit<
  CreatePrescriptionPayload,
  'medicalRecordId'
>;

export interface PrescriptionMedicalRecordOption {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  consultationDate: string;
  diagnosis: string;
}
