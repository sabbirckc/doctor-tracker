"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { ApiError, doctorsApi } from "@/lib/api";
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

const INITIAL_FORM = {
  name: "",
  specialization: "",
  hospital: "",
  phone: "",
  email: "",
};

export function CreateDoctorDialog() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState<string | null>(null);

  const createMutation = useMutation({
    mutationFn: doctorsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
      queryClient.invalidateQueries({ queryKey: ["doctor-filters"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      toast.success("Doctor created successfully");
      setForm(INITIAL_FORM);
      setError(null);
      setOpen(false);
    },
    onError: (err) => {
      if (err instanceof ApiError) {
        const firstDetail = err.details?.[0]?.message;
        setError(firstDetail || err.message);
      } else {
        setError("Failed to create doctor. Please try again.");
      }
    },
  });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    createMutation.mutate({
      name: form.name.trim(),
      specialization: form.specialization.trim(),
      hospital: form.hospital.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) {
          setError(null);
        }
      }}
    >
      <DialogTrigger render={<Button size="sm" />}>
        <Plus className="mr-1.5 h-4 w-4" />
        Add Doctor
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add New Doctor</DialogTitle>
          <DialogDescription>
            Enter the doctor&apos;s profile information to add them to the
            directory.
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
              <Label htmlFor="doctor-name">Full Name</Label>
              <Input
                id="doctor-name"
                placeholder="Dr. Sarah Ahmed"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                disabled={createMutation.isPending}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="doctor-specialization">Specialization</Label>
              <Input
                id="doctor-specialization"
                placeholder="Cardiology"
                value={form.specialization}
                onChange={(e) =>
                  setForm({ ...form, specialization: e.target.value })
                }
                disabled={createMutation.isPending}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="doctor-hospital">Hospital</Label>
              <Input
                id="doctor-hospital"
                placeholder="City General Hospital"
                value={form.hospital}
                onChange={(e) => setForm({ ...form, hospital: e.target.value })}
                disabled={createMutation.isPending}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="doctor-phone">Phone</Label>
              <Input
                id="doctor-phone"
                type="tel"
                placeholder="+880 1711-000000"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                disabled={createMutation.isPending}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="doctor-email">Email</Label>
              <Input
                id="doctor-email"
                type="email"
                placeholder="sarah.ahmed@hospital.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                disabled={createMutation.isPending}
                required
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={createMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Create Doctor
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
