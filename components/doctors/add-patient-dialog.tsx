"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { ApiError, doctorsApi } from "@/lib/api";
import type { CreatePatientPayload } from "@/types/doctor";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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

const INITIAL_FORM = {
  name: "",
  age: "",
  gender: "Male" as CreatePatientPayload["gender"],
  phone: "",
  condition: "",
  notes: "",
};

export function AddPatientDialog({
  doctorId,
  doctorName,
}: {
  doctorId: string;
  doctorName: string;
}) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState<string | null>(null);

  const addMutation = useMutation({
    mutationFn: (payload: CreatePatientPayload) =>
      doctorsApi.addPatient(doctorId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["doctor", doctorId] });
      queryClient.invalidateQueries({ queryKey: ["doctor-patients", doctorId] });
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      queryClient.invalidateQueries({ queryKey: ["patient-filters"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      toast.success("Patient added successfully");
      setForm(INITIAL_FORM);
      setError(null);
      setOpen(false);
    },
    onError: (err) => {
      if (err instanceof ApiError) {
        const firstDetail = err.details?.[0]?.message;
        setError(firstDetail || err.message);
      } else {
        setError("Failed to add patient. Please try again.");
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

    addMutation.mutate({
      name: form.name.trim(),
      age: parsedAge,
      gender: form.gender,
      phone: form.phone.trim(),
      condition: form.condition.trim(),
      notes: form.notes.trim(),
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) setError(null);
      }}
    >
      <DialogTrigger render={<Button size="sm" />}>
        <UserPlus className="mr-1.5 h-4 w-4" />
        Add Patient
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Patient</DialogTitle>
          <DialogDescription>
            Register a new patient under <span className="font-medium text-foreground">{doctorName}</span>.
          </DialogDescription>
        </DialogHeader>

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
              <Label htmlFor="patient-name">Patient Name</Label>
              <Input
                id="patient-name"
                placeholder="Rahim Uddin"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                disabled={addMutation.isPending}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="patient-age">Age</Label>
              <Input
                id="patient-age"
                type="number"
                min={0}
                max={150}
                placeholder="42"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                disabled={addMutation.isPending}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="patient-gender">Gender</Label>
              <Select
                value={form.gender}
                onValueChange={(value) => {
                  if (value === "Male" || value === "Female" || value === "Other") {
                    setForm({ ...form, gender: value });
                  }
                }}
              >
                <SelectTrigger id="patient-gender" className="w-full">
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
              <Label htmlFor="patient-phone">Phone</Label>
              <Input
                id="patient-phone"
                type="tel"
                placeholder="+880 1811-000000"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                disabled={addMutation.isPending}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="patient-condition">Condition</Label>
              <Input
                id="patient-condition"
                placeholder="Hypertension"
                value={form.condition}
                onChange={(e) =>
                  setForm({ ...form, condition: e.target.value })
                }
                disabled={addMutation.isPending}
                required
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="patient-notes">Notes (Optional)</Label>
              <Textarea
                id="patient-notes"
                placeholder="Additional medical notes or follow-up instructions..."
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                disabled={addMutation.isPending}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={addMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={addMutation.isPending}>
              {addMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Add Patient
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
