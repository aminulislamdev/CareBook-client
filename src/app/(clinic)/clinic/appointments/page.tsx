import { API_ORIGIN } from "@/lib/api/origin";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { AppointmentCard } from "@/components/patient/AppointmentCard";
import { ClinicShell } from "@/components/layouts/ClinicShell";
import { requireRole } from "@/lib/auth/require-role";
import type { AppointmentSummary, PageMeta } from "@/types/api";

export const metadata: Metadata = { title: "Clinic appointments — ForCareBook" };

export default async function ClinicAppointmentsPage({
  searchParams
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireRole("clinic", "/clinic/appointments");
  const { status } = await searchParams;
  const cookie = (await headers()).get("cookie") ?? "";
  const query = new URLSearchParams({ pageSize: "50" });
  if (status !== undefined) query.set("status", status);

  const response = await fetch(`${API_ORIGIN}/api/v1/clinics/me/appointments?${query.toString()}`, {
    cache: "no-store",
    headers: { cookie }
  });
  const appointments: AppointmentSummary[] = response.ok
    ? ((await response.json()) as { data: AppointmentSummary[]; meta: PageMeta }).data
    : [];

  return (
    <ClinicShell>
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">Clinic appointments</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Bookings scoped to your clinic only.
        </p>
        {appointments.length === 0 ? (
          <p className="mt-8 rounded-xl border bg-card p-10 text-center text-sm text-muted-foreground">
            No appointments found for your clinic.
          </p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {appointments.map((item) => (
              <AppointmentCard
                key={item.id}
                appointment={item}
                href={`/clinic/appointments/${item.id}`}
              />
            ))}
          </div>
        )}
      </div>
    </ClinicShell>
  );
}
