
export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: number;
  phoneNumber: string | null;
  email: string | null;
  address: string | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  allergies: string | null;
  chronicConditions: string | null;
  isActive: boolean;
  appointmentsCount: number;
  medicalRecordsCount: number;
  createdAt: string;
  updatedAt: string | null;
}

export interface PagedPatientsResponse {
  items: Patient[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface GetPatientsParams {
  search?: string;
  isActive?: boolean;
  page: number;
  pageSize: number;
}

export interface PatientPayload {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: number;
  phoneNumber: string | null;
  email: string | null;
  address: string | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  allergies: string | null;
  chronicConditions: string | null;
  isActive: boolean;
}

export const patientGenders = [
  { value: 1, label: 'male' },
  { value: 2, label: 'female' },
  { value: 3, label: 'other' },
  { value: 4, label: 'notSpecified' },
] as const;
