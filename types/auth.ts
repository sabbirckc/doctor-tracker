export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "admin";
}

export interface ApiErrorDetail {
  field: string;
  message: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  user: AuthUser;
}
