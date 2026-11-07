export interface Specialization {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  doctorsCount: number;
  createdAt: string;
  updatedAt: string | null;
}

export interface PagedSpecializationsResponse {
  items: Specialization[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface GetSpecializationsParams {
  search?: string;
  isActive?: boolean;
  page: number;
  pageSize: number;
}

export interface SpecializationPayload {
  name: string;
  description: string | null;
  isActive: boolean;
}