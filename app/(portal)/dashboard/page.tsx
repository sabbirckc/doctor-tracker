"use client";

import Link from "next/link";
import { ArrowRight, ShieldCheck, UserRound, Users } from "lucide-react";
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
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          Welcome back, {user?.name}
        </h2>
        <p className="text-sm text-muted-foreground">
          Manage your doctors, patients, and healthcare analytics from one
          place.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Portal Ready
            </CardTitle>
            <CardDescription>Authenticated admin session</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Signed in as <span className="font-medium text-foreground">{user?.email}</span>.
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <UserRound className="h-4 w-4 text-primary" />
              Doctors
            </CardTitle>
            <CardDescription>Directory & patient assignments</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/doctors">
              <Button variant="outline" size="sm">
                Open Doctors
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4 text-primary" />
              Patients
            </CardTitle>
            <CardDescription>Global records & filtering</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/patients">
              <Button variant="outline" size="sm">
                Open Patients
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
