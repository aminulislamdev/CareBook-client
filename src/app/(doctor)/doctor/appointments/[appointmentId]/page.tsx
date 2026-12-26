import { API_ORIGIN } from "@/lib/api/origin";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppointmentStatusBadge } from "@/components/patient/AppointmentStatusBadge";
import { DoctorAppointmentActions } from "@/components/doctor/DoctorAppointmentActions";
import { ProviderShell } from "@/components/layouts/ProviderShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDhakaDate, formatDhakaTime, toDhakaDateKey } from "@/lib/datetime/dhaka";
import { requireRole } from "@/lib/auth/require-role";
import type { Appointment } from "@/types/api";

export const metadata: Metadata = { title: "Appointment details — ForCareBook" };

export default async function DoctorAppointmentDetailPage({
  params
}: {
  params: Promise<{ appointmentId: string }>;
}) {
  const { appointmentId } = await params;
  await requireRole("doctor", `/doctor/appointments/${appointmentId}`);
  const cookie = (await headers()).get("cookie") ?? "";

  const response = await fetch(`${API_ORIGIN}/api/v1/appointments/${appointmentId}`, {
    cache: "no-store",
    headers: { cookie }
  });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error(`Appointment lookup failed with status ${response.status}`);
  const { data } = (await response.json()) as { data: Appointment };
  const dateKey = toDhakaDateKey(data.startAt);

  return (
    <ProviderShell>
      <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-brand-700)]">
          {data.reference}
        </p>
        <h1 className="mt-1 text-2xl font-semibold">Appointment details</h1>
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Patient: {data.patientName ?? "Patient"}</p>
            <p className="tabular-nums">
              {formatDhakaDate(dateKey)}, {formatDhakaTime(data.startAt)} – {formatDhakaTime(data.endAt)}
            </p>
            <p>Location: {data.location.name}</p>
            <p>Payment: {data.paymentStatus.replace(/_/g, " ")}</p>
            <div className="pt-2">
              <AppointmentStatusBadge status={data.status} />
            </div>
            <DoctorAppointmentActions appointment={data} mode="appointment" />
          </CardContent>
        </Card>
        <div className="mt-6">
          <Link href="/doctor/appointments" className="text-sm text-[var(--color-text-brand)] underline">
            Back to appointments
          </Link>
        </div>
      </div>
    </ProviderShell>
  );
}
