"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Mail,
  Phone,
  Stethoscope,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { doctorsApi } from "@/lib/api";
import { useDebounce } from "@/hooks/use-debounce";
import type { Patient } from "@/types/doctor";
import { AddPatientDialog } from "@/components/doctors/add-patient-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Pagination } from "@/components/shared/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

export default function DoctorDetailPage() {
  const params = useParams<{ id: string }>();
  const doctorId = params.id;
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [patientToDelete, setPatientToDelete] = useState<Patient | null>(null);

  const debouncedSearch = useDebounce(search, 350);

  const doctorQuery = useQuery({
    queryKey: ["doctor", doctorId],
    queryFn: () => doctorsApi.getById(doctorId),
    enabled: Boolean(doctorId),
  });

  const patientsQuery = useQuery({
    queryKey: [
      "doctor-patients",
      doctorId,
      { search: debouncedSearch, page, limit: PAGE_LIMIT },
    ],
    queryFn: () =>
      doctorsApi.getPatients(doctorId, {
        search: debouncedSearch || undefined,
        page,
        limit: PAGE_LIMIT,
      }),
    enabled: Boolean(doctorId),
    placeholderData: keepPreviousData,
  });

  const deleteMutation = useMutation({
    mutationFn: (patientId: string) =>
      doctorsApi.deletePatient(doctorId, patientId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["doctor", doctorId] });
      queryClient.invalidateQueries({
        queryKey: ["doctor-patients", doctorId],
      });
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      toast.success("Patient removed from doctor's list");
      setPatientToDelete(null);
    },
    onError: () => {
      toast.error("Failed to remove patient. Please try again.");
    },
  });

  const doctor = doctorQuery.data?.doctor;
  const patients = patientsQuery.data?.patients ?? [];
  const pagination = patientsQuery.data?.pagination;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/doctors">
          <Button variant="ghost" size="sm" className="-ml-2 text-muted-foreground">
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Back to Doctors
          </Button>
        </Link>
      </div>

      {/* Doctor Profile Summary */}
      {doctorQuery.isLoading ? (
        <Skeleton className="h-36 w-full rounded-xl" />
      ) : doctorQuery.isError || !doctor ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-destructive">
            Doctor not found or could not be loaded.
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Stethoscope className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="text-xl">{doctor.name}</CardTitle>
                      <Badge variant="secondary">{doctor.specialization}</Badge>
                    </div>
                    <CardDescription className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm">
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="h-3.5 w-3.5" />
                        {doctor.hospital}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5" />
                        {doctor.email}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5" />
                        {doctor.phone}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        Joined {formatDate(doctor.createdAt)}
                      </span>
                    </CardDescription>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="gap-1.5 px-3 py-1 text-xs">
                    <Users className="h-3.5 w-3.5" />
                    {doctor.patientCount} Patients
                  </Badge>
                  <AddPatientDialog
                    doctorId={doctor.id}
                    doctorName={doctor.name}
                  />
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Doctor's Patients Table */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="text-base font-semibold">
                    Assigned Patients
                    {pagination ? ` (${pagination.total})` : ""}
                  </CardTitle>
                  <CardDescription>
                    Patients currently under {doctor.name}&apos;s care
                  </CardDescription>
                </div>
                <SearchInput
                  value={search}
                  onChange={(val) => {
                    setSearch(val);
                    setPage(1);
                  }}
                  placeholder="Search patients by name, condition, phone..."
                  className="sm:max-w-xs"
                />
              </div>
            </CardHeader>

            <CardContent>
              {patientsQuery.isLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full rounded-lg" />
                  ))}
                </div>
              ) : patients.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                    <Users className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <p className="font-medium">No patients found</p>
                  <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                    {search
                      ? "No patients match your search query."
                      : `Add a patient under ${doctor.name} using the button above.`}
                  </p>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Patient Name</TableHead>
                          <TableHead>Age / Gender</TableHead>
                          <TableHead>Condition</TableHead>
                          <TableHead>Phone</TableHead>
                          <TableHead>Added</TableHead>
                          <TableHead className="text-right">Action</TableHead>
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
                              <Badge variant="secondary">
                                {patient.condition}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {patient.phone}
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {formatDate(patient.createdAt)}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                onClick={() => setPatientToDelete(patient)}
                              >
                                <Trash2 className="mr-1.5 h-4 w-4" />
                                Remove
                              </Button>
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

          <ConfirmDialog
            open={Boolean(patientToDelete)}
            onOpenChange={(open) => {
              if (!open) setPatientToDelete(null);
            }}
            title="Remove Patient?"
            description={`Are you sure you want to delete ${patientToDelete?.name ?? "this patient"} from ${doctor.name}'s patient list? This action cannot be undone.`}
            confirmText="Delete Patient"
            variant="destructive"
            isLoading={deleteMutation.isPending}
            onConfirm={async () => {
              if (patientToDelete) {
                await deleteMutation.mutateAsync(patientToDelete.id);
              }
            }}
          />
        </>
      )}
    </div>
  );
}
