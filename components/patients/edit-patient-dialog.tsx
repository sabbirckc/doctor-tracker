"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ApiError, patientsApi } from "@/lib/api";
import type {
  PatientDoctorSummary,
  PatientWithDoctor,
  UpdatePatientPayload,
} from "@/types/patient";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface EditPatientDialogProps {
  patient: PatientWithDoctor | null;
  doctors: PatientDoctorSummary[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function EditPatientForm({
  patient,
  doctors,
  onClose,
}: {
  patient: PatientWithDoctor;
  doctors: PatientDoctorSummary[];
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    name: patient.name,
    age: String(patient.age),
    gender: patient.gender,
    phone: patient.phone,
    condition: patient.condition,
    notes: patient.notes ?? "",
    doctorId: patient.doctorId,
  });
  const [error, setError] = useState<string | null>(null);

  const updateMutation = useMutation({
    mutationFn: (payload: UpdatePatientPayload) =>
      patientsApi.update(patient.id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      queryClient.invalidateQueries({ queryKey: ["patient-filters"] });
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
      queryClient.invalidateQueries({ queryKey: ["doctor-patients"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      toast.success("Patient updated successfully");
      onClose();
    },
    onError: (err) => {
      if (err instanceof ApiError) {
        const firstDetail = err.details?.[0]?.message;
        setError(firstDetail || err.message);
      } else {
        setError("Failed to update patient. Please try again.");
      }
    },
  });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const parsedAge = Number(form.age);
    if (Number.isNaN(parsedAge) || parsedAge < 0 || parsedAge > 150) {
      setError("Please enter a valid age between 0 and 150.");
      return;
    }

    updateMutation.mutate({
      name: form.name.trim(),
      age: parsedAge,
      gender: form.gender,
      phone: form.phone.trim(),
      condition: form.condition.trim(),
      notes: form.notes.trim(),
      doctorId: form.doctorId,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="edit-patient-name">Patient Name</Label>
          <Input
            id="edit-patient-name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            disabled={updateMutation.isPending}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-patient-age">Age</Label>
          <Input
            id="edit-patient-age"
            type="number"
            min={0}
            max={150}
            value={form.age}
            onChange={(e) => setForm({ ...form, age: e.target.value })}
            disabled={updateMutation.isPending}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-patient-gender">Gender</Label>
          <Select
            value={form.gender}
            onValueChange={(value) => {
              if (value === "Male" || value === "Female" || value === "Other") {
                setForm({ ...form, gender: value });
              }
            }}
          >
            <SelectTrigger id="edit-patient-gender" className="w-full">
              <SelectValue placeholder="Select gender" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Male">Male</SelectItem>
              <SelectItem value="Female">Female</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-patient-phone">Phone</Label>
          <Input
            id="edit-patient-phone"
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            disabled={updateMutation.isPending}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-patient-condition">Condition</Label>
          <Input
            id="edit-patient-condition"
            value={form.condition}
            onChange={(e) => setForm({ ...form, condition: e.target.value })}
            disabled={updateMutation.isPending}
            required
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="edit-patient-doctor">Assigned Doctor</Label>
          <Select
            value={form.doctorId}
            onValueChange={(value) => {
              if (value) setForm({ ...form, doctorId: value });
            }}
          >
            <SelectTrigger id="edit-patient-doctor" className="w-full">
              <SelectValue placeholder="Select doctor" />
            </SelectTrigger>
            <SelectContent>
              {doctors.map((doc) => (
                <SelectItem key={doc.id} value={doc.id}>
                  {doc.name} ({doc.specialization})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="edit-patient-notes">Notes</Label>
          <Textarea
            id="edit-patient-notes"
            rows={3}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            disabled={updateMutation.isPending}
          />
        </div>
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={updateMutation.isPending}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={updateMutation.isPending}>
          {updateMutation.isPending && (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          )}
          Save Changes
        </Button>
      </DialogFooter>
    </form>
  );
}

export function EditPatientDialog({
  patient,
  doctors,
  open,
  onOpenChange,
}: EditPatientDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Patient</DialogTitle>
          <DialogDescription>
            Update patient details or reassign to another doctor.
          </DialogDescription>
        </DialogHeader>

        {patient && (
          <EditPatientForm
            key={patient.id}
            patient={patient}
            doctors={doctors}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
