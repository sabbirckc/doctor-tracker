import { Users } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function PatientsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Patients</h2>
        <p className="text-sm text-muted-foreground">
          Browse, search, filter, edit, and manage all patient records across
          doctors.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="h-4 w-4 text-primary" />
            Patient Directory
          </CardTitle>
          <CardDescription>
            Patient CRUD, search, condition/date/doctor filters, and pagination
            will be connected in Step 5.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Navigation and App Shell are ready.
        </CardContent>
      </Card>
    </div>
  );
}
