"use client";

import { useState } from "react";
import Link from "next/link";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  Calendar,
  Pencil,
  Phone,
  RotateCcw,
  Stethoscope,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { patientsApi } from "@/lib/api";
import { useDebounce } from "@/hooks/use-debounce";
import type { PatientWithDoctor } from "@/types/patient";
import { EditPatientDialog } from "@/components/patients/edit-patient-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Pagination } from "@/components/shared/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const PAGE_LIMIT = 10;

function formatDate(dateStr: string) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(dateStr));
}

export default function PatientsPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [condition, setCondition] = useState("all");
  const [doctorId, setDoctorId] = useState("all");
  const [gender, setGender] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);

  const [patientToEdit, setPatientToEdit] = useState<PatientWithDoctor | null>(
    null
  );
  const [patientToDelete, setPatientToDelete] =
    useState<PatientWithDoctor | null>(null);

  const debouncedSearch = useDebounce(search, 350);

  const filtersQuery = useQuery({
    queryKey: ["patient-filters"],
    queryFn: patientsApi.getFilters,
    staleTime: 60 * 1000,
  });

  const patientsQuery = useQuery({
    queryKey: [
      "patients",
      {
        search: debouncedSearch,
        condition,
        doctorId,
        gender,
        startDate,
        endDate,
        page,
        limit: PAGE_LIMIT,
      },
    ],
    queryFn: () =>
      patientsApi.list({
        search: debouncedSearch || undefined,
        condition: condition === "all" ? undefined : condition,
        doctorId: doctorId === "all" ? undefined : doctorId,
        gender:
          gender === "Male" || gender === "Female" || gender === "Other"
            ? gender
            : undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        page,
        limit: PAGE_LIMIT,
      }),
    placeholderData: keepPreviousData,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => patientsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      queryClient.invalidateQueries({ queryKey: ["patient-filters"] });
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
      queryClient.invalidateQueries({ queryKey: ["doctor-patients"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      toast.success("Patient deleted successfully");
      setPatientToDelete(null);
    },
    onError: () => {
      toast.error("Failed to delete patient. Please try again.");
    },
  });

  const hasActiveFilters =
    Boolean(search) ||
    condition !== "all" ||
    doctorId !== "all" ||
    gender !== "all" ||
    Boolean(startDate) ||
    Boolean(endDate);

  function resetFilters() {
    setSearch("");
    setCondition("all");
    setDoctorId("all");
    setGender("all");
    setStartDate("");
    setEndDate("");
    setPage(1);
  }

  const patients = patientsQuery.data?.patients ?? [];
  const pagination = patientsQuery.data?.pagination;
  const doctors = filtersQuery.data?.doctors ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Patients</h2>
          <p className="text-sm text-muted-foreground">
            Search, filter, edit, and manage all patients across every doctor.
          </p>
        </div>
        <Link href="/doctors">
          <Button variant="outline" size="sm">
            <Stethoscope className="mr-1.5 h-4 w-4" />
            Add Patient via Doctor
          </Button>
        </Link>
      </div>

      {/* Filters Card */}
      <Card>
        <CardContent className="pt-5">
          <div className="flex flex-col gap-3">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <SearchInput
                value={search}
                onChange={(val) => {
                  setSearch(val);
                  setPage(1);
                }}
                placeholder="Search by name, condition, phone..."
                className="sm:max-w-none"
              />

              <Select
                value={condition}
                onValueChange={(val) => {
                  setCondition(val ?? "all");
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="All Conditions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Conditions</SelectItem>
                  {(filtersQuery.data?.conditions ?? []).map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={doctorId}
                onValueChange={(val) => {
                  setDoctorId(val ?? "all");
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="All Doctors" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Doctors</SelectItem>
                  {doctors.map((doc) => (
                    <SelectItem key={doc.id} value={doc.id}>
                      {doc.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={gender}
                onValueChange={(val) => {
                  setGender(val ?? "all");
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="All Genders" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Genders</SelectItem>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-muted-foreground">From</span>
                <Input
                  type="date"
                  aria-label="Start date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setPage(1);
                  }}
                  className="w-36"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-muted-foreground">To</span>
                <Input
                  type="date"
                  aria-label="End date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setPage(1);
                  }}
                  className="w-36"
                />
              </div>

              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetFilters}
                  className="text-muted-foreground"
                >
                  <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                  Reset Filters
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Patients Table Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">
              All Patients
              {pagination ? ` (${pagination.total})` : ""}
            </CardTitle>
            {patientsQuery.isFetching && !patientsQuery.isLoading && (
              <span className="text-xs text-muted-foreground">Updating...</span>
            )}
          </div>
        </CardHeader>

        <CardContent>
          {patientsQuery.isError ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
              Failed to load patients. Please check that the server is running
              and try again.
            </div>
          ) : patientsQuery.isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full rounded-lg" />
              ))}
            </div>
          ) : patients.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <Users className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="font-medium">No patients found</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                {hasActiveFilters
                  ? "Try adjusting your search or filter criteria."
                  : "Patients added under doctors will appear here."}
              </p>
              {hasActiveFilters && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={resetFilters}
                >
                  Clear Filters
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient</TableHead>
                      <TableHead>Age / Gender</TableHead>
                      <TableHead>Condition</TableHead>
                      <TableHead>Assigned Doctor</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Added</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {patients.map((patient) => (
                      <TableRow key={patient.id}>
                        <TableCell>
                          <div className="font-medium">{patient.name}</div>
                          {patient.notes && (
                            <p className="max-w-xs truncate text-xs text-muted-foreground">
                              {patient.notes}
                            </p>
                          )}
                        </TableCell>
                        <TableCell className="text-sm">
                          {patient.age} yrs · {patient.gender}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{patient.condition}</Badge>
                        </TableCell>
                        <TableCell>
                          {patient.doctor ? (
                            <Link
                              href={`/doctors/${patient.doctor.id}`}
                              className="inline-flex flex-col hover:underline"
                            >
                              <span className="text-sm font-medium">
                                {patient.doctor.name}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {patient.doctor.specialization}
                              </span>
                            </Link>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              Unassigned
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <Phone className="h-3.5 w-3.5" />
                            <span>{patient.phone}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Calendar className="h-3.5 w-3.5" />
                            <span>{formatDate(patient.createdAt)}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setPatientToEdit(patient)}
                            >
                              <Pencil className="mr-1 h-3.5 w-3.5" />
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => setPatientToDelete(patient)}
                            >
                              <Trash2 className="mr-1 h-3.5 w-3.5" />
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {pagination && (
                <Pagination
                  page={pagination.page}
                  totalPages={pagination.totalPages}
                  totalItems={pagination.total}
                  limit={pagination.limit}
                  onPageChange={setPage}
                  isLoading={patientsQuery.isFetching}
                />
              )}
            </>
          )}
        </CardContent>
      </Card>

      <EditPatientDialog
        patient={patientToEdit}
        doctors={doctors}
        open={Boolean(patientToEdit)}
        onOpenChange={(open) => {
          if (!open) setPatientToEdit(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(patientToDelete)}
        onOpenChange={(open) => {
          if (!open) setPatientToDelete(null);
        }}
        title="Delete Patient?"
        description={`Are you sure you want to permanently delete ${patientToDelete?.name ?? "this patient"}? This action cannot be undone.`}
        confirmText="Delete Patient"
        variant="destructive"
        isLoading={deleteMutation.isPending}
        onConfirm={async () => {
          if (patientToDelete) {
            await deleteMutation.mutateAsync(patientToDelete.id);
          }
        }}
      />
    </div>
  );
}
