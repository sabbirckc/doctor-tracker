"use client";

import { memo, useMemo } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  ConditionBreakdownPoint,
  DateStatPoint,
  PatientsPerDoctorPoint,
} from "@/types/dashboard";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function formatShortDate(isoDate: string) {
  const [, month, day] = isoDate.split("-");
  const date = new Date(Date.UTC(2026, Number(month) - 1, Number(day)));
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export const DateStatsChart = memo(function DateStatsChart({
  data,
  rangeDays,
}: {
  data: DateStatPoint[];
  rangeDays: number;
}) {
  const chartData = useMemo(
    () =>
      data.map((point) => ({
        ...point,
        label: formatShortDate(point.date),
      })),
    [data]
  );

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle className="text-base font-semibold">
          Registration Trends (Last {rangeDays} Days)
        </CardTitle>
        <CardDescription>
          Daily doctors and patients added to the system
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
            >
              <defs>
                <linearGradient id="patientsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="doctorsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                minTickGap={24}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid hsl(var(--border))",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Area
                type="monotone"
                dataKey="patients"
                name="Patients"
                stroke="#2563eb"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#patientsFill)"
              />
              <Area
                type="monotone"
                dataKey="doctors"
                name="Doctors"
                stroke="#10b981"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#doctorsFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
});

export const PatientsPerDoctorChart = memo(function PatientsPerDoctorChart({
  data,
}: {
  data: PatientsPerDoctorPoint[];
}) {
  const chartData = useMemo(
    () =>
      data.map((item) => ({
        ...item,
        shortName:
          item.name.length > 16 ? `${item.name.slice(0, 15)}…` : item.name,
      })),
    [data]
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold">
          Patients per Doctor
        </CardTitle>
        <CardDescription>
          Top doctors ranked by assigned patient count
        </CardDescription>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
            No doctor data available yet.
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 12, left: -16, bottom: 16 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="shortName"
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid hsl(var(--border))",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="patientCount"
                  name="Patients"
                  fill="#2563eb"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={42}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
});

export const ConditionBreakdownChart = memo(function ConditionBreakdownChart({
  data,
}: {
  data: ConditionBreakdownPoint[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold">
          Patients by Condition
        </CardTitle>
        <CardDescription>
          Most common patient conditions recorded
        </CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
            No patient conditions recorded yet.
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                layout="vertical"
                margin={{ top: 8, right: 16, left: 16, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="condition"
                  width={100}
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid hsl(var(--border))",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="count"
                  name="Patients"
                  fill="#0d9488"
                  radius={[0, 6, 6, 0]}
                  maxBarSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
});
