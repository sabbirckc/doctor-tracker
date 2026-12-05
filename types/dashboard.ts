export interface DashboardSummary {
  totalDoctors: number;
  totalPatients: number;
  avgPatientsPerDoctor: number;
  totalSpecializations: number;
}

export interface PatientsPerDoctorPoint {
  id: string;
  name: string;
  specialization: string;
  patientCount: number;
}

export interface DateStatPoint {
  date: string;
  doctors: number;
  patients: number;
}

export interface ConditionBreakdownPoint {
  condition: string;
  count: number;
}

export interface RecentDoctorItem {
  id: string;
  name: string;
  specialization: string;
  hospital: string;
  createdAt: string;
}

export interface RecentPatientItem {
  id: string;
  name: string;
  condition: string;
  age: number;
  gender: string;
  doctorName: string;
  createdAt: string;
}

export interface DashboardStatsResponse {
  success: boolean;
  rangeDays: number;
  summary: DashboardSummary;
  patientsPerDoctor: PatientsPerDoctorPoint[];
  dateStats: DateStatPoint[];
  conditionBreakdown: ConditionBreakdownPoint[];
  recentDoctors: RecentDoctorItem[];
  recentPatients: RecentPatientItem[];
}
