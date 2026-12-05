import { UserRound } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function DoctorsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Doctors</h2>
        <p className="text-sm text-muted-foreground">
          Create, search, filter, and manage doctors and their assigned
          patients.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <UserRound className="h-4 w-4 text-primary" />
            Doctor Directory
          </CardTitle>
          <CardDescription>
            Doctor CRUD, search, filtering, pagination, and doctor-patient
            management will be connected in Step 4.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Navigation and App Shell are ready.
        </CardContent>
      </Card>
    </div>
  );
}
