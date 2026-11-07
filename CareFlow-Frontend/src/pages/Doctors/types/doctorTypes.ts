
export interface Doctor {
  id: string;
  userId: string | null;
  specializationId: string;
  specializationName: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  licenseNumber: string | null;
  biography: string | null;
  isActive: boolean;
  appointmentsCount: number;
  medicalRecordsCount: number;
  createdAt: string;
  updatedAt: string | null;
}

export interface PagedDoctorsResponse {
  items: Doctor[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface GetDoctorsParams {
  search?: string;
  specializationId?: string;
  isActive?: boolean;
  page: number;
  pageSize: number;
}

export interface DoctorPayload {
  userId: string | null;
  specializationId: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  licenseNumber: string | null;
  biography: string | null;
  isActive: boolean;
}

export interface SpecializationOption {
  id: string;
  name: string;
  isActive: boolean;
}
