"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  Activity,
  ArrowRight,
  Building2,
  Stethoscope,
  TrendingUp,
  UserRound,
  Users,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { dashboardApi } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const DateStatsChart = dynamic(
  () =>
    import("@/components/dashboard/dashboard-charts").then(
      (mod) => mod.DateStatsChart
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-80 w-full rounded-xl lg:col-span-2" />,
  }
);

const PatientsPerDoctorChart = dynamic(
  () =>
    import("@/components/dashboard/dashboard-charts").then(
      (mod) => mod.PatientsPerDoctorChart
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-80 w-full rounded-xl" />,
  }
);

const ConditionBreakdownChart = dynamic(
  () =>
    import("@/components/dashboard/dashboard-charts").then(
      (mod) => mod.ConditionBreakdownChart
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-80 w-full rounded-xl" />,
  }
);

function formatDate(dateStr: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(dateStr));
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [rangeDays, setRangeDays] = useState(30);

  const statsQuery = useQuery({
    queryKey: ["dashboard-stats", rangeDays],
    queryFn: () => dashboardApi.getStats(rangeDays),
    placeholderData: keepPreviousData,
  });

  const stats = statsQuery.data;

  return (
    <div className="space-y-6">
      {/* Header & Range Selector */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Welcome back, {user?.name}
          </h2>
          <p className="text-sm text-muted-foreground">
            Overview of doctors, patient volume, and registration analytics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Select
            value={String(rangeDays)}
            onValueChange={(val) => {
              if (val) setRangeDays(Number(val));
            }}
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Date range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {statsQuery.isError ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          Failed to load dashboard statistics. Please verify the backend server
          is running.
        </div>
      ) : statsQuery.isLoading || !stats ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Skeleton className="h-80 w-full rounded-xl lg:col-span-2" />
            <Skeleton className="h-80 w-full rounded-xl" />
            <Skeleton className="h-80 w-full rounded-xl" />
          </div>
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Doctors
                </CardTitle>
                <UserRound className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {stats.summary.totalDoctors}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Registered across all hospitals
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Patients
                </CardTitle>
                <Users className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {stats.summary.totalPatients}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Active patient records
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Avg Patients / Doctor
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {stats.summary.avgPatientsPerDoctor}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Average caseload per doctor
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Specializations
                </CardTitle>
                <Activity className="h-4 w-4 text-teal-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {stats.summary.totalSpecializations}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Distinct medical specialties
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Interactive Charts */}
          <div className="grid gap-4 lg:grid-cols-2">
            <DateStatsChart
              data={stats.dateStats}
              rangeDays={stats.rangeDays}
            />
            <PatientsPerDoctorChart data={stats.patientsPerDoctor} />
            <ConditionBreakdownChart data={stats.conditionBreakdown} />
          </div>

          {/* Recent Records */}
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div>
                  <CardTitle className="text-base font-semibold">
                    Recent Doctors
                  </CardTitle>
                  <CardDescription>Latest doctors added</CardDescription>
                </div>
                <Link href="/doctors">
                  <Button variant="ghost" size="sm">
                    View all
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {stats.recentDoctors.length === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    No doctors added yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {stats.recentDoctors.map((doc) => (
                      <Link
                        key={doc.id}
                        href={`/doctors/${doc.id}`}
                        className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <p className="truncate text-sm font-medium">
                            {doc.name}
                          </p>
                          <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                            <Building2 className="h-3 w-3 shrink-0" />
                            <span>{doc.hospital}</span>
                          </p>
                        </div>
                        <div className="ml-3 flex flex-col items-end gap-1">
                          <Badge variant="secondary" className="text-xs">
                            {doc.specialization}
                          </Badge>
                          <span className="text-[11px] text-muted-foreground">
                            {formatDate(doc.createdAt)}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div>
                  <CardTitle className="text-base font-semibold">
                    Recent Patients
                  </CardTitle>
                  <CardDescription>Latest patients registered</CardDescription>
                </div>
                <Link href="/patients">
                  <Button variant="ghost" size="sm">
                    View all
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {stats.recentPatients.length === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    No patients registered yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {stats.recentPatients.map((patient) => (
                      <div
                        key={patient.id}
                        className="flex items-center justify-between rounded-lg border p-3"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <p className="truncate text-sm font-medium">
                            {patient.name}{" "}
                            <span className="text-xs font-normal text-muted-foreground">
                              ({patient.age}y · {patient.gender})
                            </span>
                          </p>
                          <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                            <Stethoscope className="h-3 w-3 shrink-0" />
                            <span>{patient.doctorName}</span>
                          </p>
                        </div>
                        <div className="ml-3 flex flex-col items-end gap-1">
                          <Badge variant="outline" className="text-xs">
                            {patient.condition}
                          </Badge>
                          <span className="text-[11px] text-muted-foreground">
                            {formatDate(patient.createdAt)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
