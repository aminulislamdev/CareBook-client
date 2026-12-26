import type { Metadata } from "next";
import { Suspense } from "react";
import { AppointmentList } from "@/components/patient/AppointmentList";
import { PatientShell } from "@/components/layouts/PatientShell";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/lib/auth/require-role";

export const metadata: Metadata = {
  title: "My appointments — ForCareBook",
  description: "Your appointment history and upcoming visits."
};

export default async function PatientAppointmentsPage() {
  await requireRole("patient", "/patient/appointments");

  return (
    <PatientShell>
      <Suspense fallback={<Skeleton className="mx-auto mt-8 h-64 max-w-5xl rounded-xl" />}>
        <AppointmentList />
      </Suspense>
    </PatientShell>
  );
}
