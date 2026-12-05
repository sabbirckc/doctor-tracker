export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
  patientCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  phone: string;
  condition: string;
  notes: string;
  doctorId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDoctorPayload {
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
}

export interface CreatePatientPayload {
  name: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  phone: string;
  condition: string;
  notes?: string;
}

export interface DoctorsListParams {
  search?: string;
  specialization?: string;
  hospital?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface DoctorsListResponse {
  success: boolean;
  doctors: Doctor[];
  pagination: PaginationMeta;
}

export interface DoctorFiltersResponse {
  success: boolean;
  specializations: string[];
  hospitals: string[];
}

export interface DoctorDetailResponse {
  success: boolean;
  doctor: Doctor;
}

export interface DoctorPatientsResponse {
  success: boolean;
  patients: Patient[];
  pagination: PaginationMeta;
}
