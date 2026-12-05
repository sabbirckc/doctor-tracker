"use client";

import { LogOut, ShieldCheck, Stethoscope } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function DashboardPage() {
  const { user, logout } = useAuth();

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-muted/40 px-4 py-10">
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Stethoscope className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">
                  Doctor Tracker
                </h1>
                <p className="text-xs text-muted-foreground">Admin Portal</p>
              </div>
            </div>

            <Button variant="outline" size="sm" onClick={logout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <ShieldCheck className="h-5 w-5 text-emerald-600" />
                Authenticated Session Active
              </CardTitle>
              <CardDescription>
                You are signed in as an administrator. Dashboard analytics,
                doctors, and patients views will be wired up in the next steps.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p>
                <span className="font-medium text-muted-foreground">Name:</span>{" "}
                {user?.name}
              </p>
              <p>
                <span className="font-medium text-muted-foreground">Email:</span>{" "}
                {user?.email}
              </p>
              <p>
                <span className="font-medium text-muted-foreground">Role:</span>{" "}
                <span className="capitalize">{user?.role}</span>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
