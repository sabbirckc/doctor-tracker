"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  Building2,
  Calendar,
  Mail,
  Phone,
  RotateCcw,
  UserRound,
  Users,
} from "lucide-react";
import { doctorsApi } from "@/lib/api";
import { useDebounce } from "@/hooks/use-debounce";
import { CreateDoctorDialog } from "@/components/doctors/create-doctor-dialog";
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

export default function DoctorsPage() {
  const [search, setSearch] = useState("");
  const [specialization, setSpecialization] = useState("all");
  const [hospital, setHospital] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 350);

  const filtersQuery = useQuery({
    queryKey: ["doctor-filters"],
    queryFn: doctorsApi.getFilters,
    staleTime: 60 * 1000,
  });

  const doctorsQuery = useQuery({
    queryKey: [
      "doctors",
      {
        search: debouncedSearch,
        specialization,
        hospital,
        startDate,
        endDate,
        page,
        limit: PAGE_LIMIT,
      },
    ],
    queryFn: () =>
      doctorsApi.list({
        search: debouncedSearch || undefined,
        specialization: specialization === "all" ? undefined : specialization,
        hospital: hospital === "all" ? undefined : hospital,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        page,
        limit: PAGE_LIMIT,
      }),
    placeholderData: keepPreviousData,
  });

  const hasActiveFilters =
    Boolean(search) ||
    specialization !== "all" ||
    hospital !== "all" ||
    Boolean(startDate) ||
    Boolean(endDate);

  function resetFilters() {
    setSearch("");
    setSpecialization("all");
    setHospital("all");
    setStartDate("");
    setEndDate("");
    setPage(1);
  }

  const doctors = doctorsQuery.data?.doctors ?? [];
  const pagination = doctorsQuery.data?.pagination;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Doctors</h2>
          <p className="text-sm text-muted-foreground">
            Manage registered doctors, filter by specialty or date, and view
            their patients.
          </p>
        </div>
        <CreateDoctorDialog />
      </div>

      {/* Filters Card */}
      <Card>
        <CardContent className="pt-5">
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <SearchInput
                value={search}
                onChange={(val) => {
                  setSearch(val);
                  setPage(1);
                }}
                placeholder="Search by name, email, specialty, hospital..."
                className="lg:max-w-xs"
              />

              <Select
                value={specialization}
                onValueChange={(val) => {
                  setSpecialization(val ?? "all");
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full lg:w-48">
                  <SelectValue placeholder="All Specializations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Specializations</SelectItem>
                  {(filtersQuery.data?.specializations ?? []).map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={hospital}
                onValueChange={(val) => {
                  setHospital(val ?? "all");
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full lg:w-48">
                  <SelectValue placeholder="All Hospitals" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Hospitals</SelectItem>
                  {(filtersQuery.data?.hospitals ?? []).map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="flex flex-1 flex-wrap items-center gap-2">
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
                    Reset
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Doctors Table Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">
              Doctor Directory
              {pagination ? ` (${pagination.total})` : ""}
            </CardTitle>
            {doctorsQuery.isFetching && !doctorsQuery.isLoading && (
              <span className="text-xs text-muted-foreground">Updating...</span>
            )}
          </div>
        </CardHeader>

        <CardContent>
          {doctorsQuery.isError ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
              Failed to load doctors. Please check that the server is running
              and try again.
            </div>
          ) : doctorsQuery.isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full rounded-lg" />
              ))}
            </div>
          ) : doctors.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <UserRound className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="font-medium">No doctors found</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                {hasActiveFilters
                  ? "Try adjusting your search or filter criteria."
                  : "Get started by adding your first doctor to the directory."}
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
                      <TableHead>Doctor</TableHead>
                      <TableHead>Specialization</TableHead>
                      <TableHead>Hospital</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead className="text-center">Patients</TableHead>
                      <TableHead>Added</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {doctors.map((doctor) => (
                      <TableRow key={doctor.id}>
                        <TableCell>
                          <div className="font-medium">{doctor.name}</div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Mail className="h-3 w-3" />
                            <span>{doctor.email}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {doctor.specialization}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5 text-sm">
                            <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                            <span>{doctor.hospital}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <Phone className="h-3.5 w-3.5" />
                            <span>{doctor.phone}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="outline" className="gap-1">
                            <Users className="h-3 w-3" />
                            {doctor.patientCount}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Calendar className="h-3.5 w-3.5" />
                            <span>{formatDate(doctor.createdAt)}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Link href={`/doctors/${doctor.id}`}>
                            <Button variant="outline" size="sm">
                              View Patients
                            </Button>
                          </Link>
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
                  isLoading={doctorsQuery.isFetching}
                />
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
