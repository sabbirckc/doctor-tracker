import type { ApiErrorDetail, AuthResponse, LoginPayload } from "@/types/auth";
import type {
  CreateDoctorPayload,
  CreatePatientPayload,
  Doctor,
  DoctorDetailResponse,
  DoctorFiltersResponse,
  DoctorPatientsResponse,
  DoctorsListParams,
  DoctorsListResponse,
  Patient,
} from "@/types/doctor";
import type {
  PatientFiltersResponse,
  PatientsListParams,
  PatientsListResponse,
  PatientWithDoctor,
  UpdatePatientPayload,
} from "@/types/patient";
import type { DashboardStatsResponse } from "@/types/dashboard";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

function getRequestBaseUrl() {
  // In the browser, use same-origin Next.js rewrites (/api/* -> Express)
  // so HttpOnly auth cookies stay first-party in both local dev and production.
  if (typeof window !== "undefined") {
    return "";
  }
  return API_BASE_URL.replace(/\/$/, "");
}

export class ApiError extends Error {
  status: number;
  details?: ApiErrorDetail[];

  constructor(message: string, status: number, details?: ApiErrorDetail[]) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

function buildQueryString(
  params?: Record<string, string | number | undefined | null>
) {
  if (!params) return "";
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(value));
    }
  }
  const qs = searchParams.toString();
  return qs ? `?${qs}` : "";
}

export async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${getRequestBaseUrl()}${normalizedPath}`;
  const response = await fetch(url, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      data?.message || `Request failed (${response.status})`,
      response.status,
      data?.details
    );
  }

  return data as T;
}

export const authApi = {
  login: (payload: LoginPayload) =>
    apiFetch<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  logout: () =>
    apiFetch<{ success: boolean; message: string }>("/api/auth/logout", {
      method: "POST",
    }),
  getMe: () => apiFetch<AuthResponse>("/api/auth/me"),
};

export const doctorsApi = {
  list: (params?: DoctorsListParams) =>
    apiFetch<DoctorsListResponse>(
      `/api/doctors${buildQueryString(params as Record<string, string | number | undefined>)}`
    ),
  getFilters: () => apiFetch<DoctorFiltersResponse>("/api/doctors/filters"),
  getById: (id: string) => apiFetch<DoctorDetailResponse>(`/api/doctors/${id}`),
  create: (payload: CreateDoctorPayload) =>
    apiFetch<{ success: boolean; message: string; doctor: Doctor }>(
      "/api/doctors",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    ),
  getPatients: (
    doctorId: string,
    params?: { search?: string; page?: number; limit?: number }
  ) =>
    apiFetch<DoctorPatientsResponse>(
      `/api/doctors/${doctorId}/patients${buildQueryString(params)}`
    ),
  addPatient: (doctorId: string, payload: CreatePatientPayload) =>
    apiFetch<{ success: boolean; message: string; patient: Patient }>(
      `/api/doctors/${doctorId}/patients`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    ),
  deletePatient: (doctorId: string, patientId: string) =>
    apiFetch<{ success: boolean; message: string }>(
      `/api/doctors/${doctorId}/patients/${patientId}`,
      {
        method: "DELETE",
      }
    ),
};

export const patientsApi = {
  list: (params?: PatientsListParams) =>
    apiFetch<PatientsListResponse>(
      `/api/patients${buildQueryString(params as Record<string, string | number | undefined>)}`
    ),
  getFilters: () => apiFetch<PatientFiltersResponse>("/api/patients/filters"),
  update: (id: string, payload: UpdatePatientPayload) =>
    apiFetch<{ success: boolean; message: string; patient: PatientWithDoctor }>(
      `/api/patients/${id}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    ),
  delete: (id: string) =>
    apiFetch<{ success: boolean; message: string }>(`/api/patients/${id}`, {
      method: "DELETE",
    }),
};

export const dashboardApi = {
  getStats: (days = 30) =>
    apiFetch<DashboardStatsResponse>(`/api/dashboard/stats?days=${days}`),
};

export function checkServerHealth() {
  return apiFetch<{ success: boolean; message: string; database: string }>(
    "/api/health"
  );
}
