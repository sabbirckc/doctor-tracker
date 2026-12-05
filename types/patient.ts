import type { PaginationMeta, Patient } from "@/types/doctor";

export interface PatientDoctorSummary {
  id: string;
  name: string;
  specialization: string;
  hospital?: string;
}

export interface PatientWithDoctor extends Patient {
  doctor: PatientDoctorSummary | null;
}

export interface PatientsListParams {
  search?: string;
  condition?: string;
  doctorId?: string;
  gender?: "Male" | "Female" | "Other";
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface PatientsListResponse {
  success: boolean;
  patients: PatientWithDoctor[];
  pagination: PaginationMeta;
}

export interface PatientFiltersResponse {
  success: boolean;
  conditions: string[];
  genders: ("Male" | "Female" | "Other")[];
  doctors: PatientDoctorSummary[];
}

export interface UpdatePatientPayload {
  name?: string;
  age?: number;
  gender?: "Male" | "Female" | "Other";
  phone?: string;
  condition?: string;
  notes?: string;
  doctorId?: string;
}
