import { API_ORIGIN } from "@/lib/api/origin";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppointmentStatusBadge } from "@/components/patient/AppointmentStatusBadge";
import { ClinicShell } from "@/components/layouts/ClinicShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDhakaDate, formatDhakaTime, toDhakaDateKey } from "@/lib/datetime/dhaka";
import { requireRole } from "@/lib/auth/require-role";
import type { Appointment } from "@/types/api";

export const metadata: Metadata = { title: "Clinic appointment — ForCareBook" };

export default async function ClinicAppointmentDetailPage({
  params
}: {
  params: Promise<{ appointmentId: string }>;
}) {
  const { appointmentId } = await params;
  await requireRole("clinic", `/clinic/appointments/${appointmentId}`);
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
    <ClinicShell>
      <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-brand-700)]">
          {data.reference}
        </p>
        <h1 className="mt-1 text-2xl font-semibold">Clinic appointment</h1>
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Patient: {data.patientName ?? "Patient"}</p>
            <p>Doctor: {data.doctorName ?? "Doctor"}</p>
            <p className="tabular-nums">
              {formatDhakaDate(dateKey)}, {formatDhakaTime(data.startAt)} – {formatDhakaTime(data.endAt)}
            </p>
            <p>Location: {data.location.name}</p>
            <p>Payment: {data.paymentStatus.replace(/_/g, " ")}</p>
            <div className="pt-2">
              <AppointmentStatusBadge status={data.status} />
            </div>
          </CardContent>
        </Card>
        <div className="mt-6">
          <Link href="/clinic/appointments" className="text-sm text-[var(--color-text-brand)] underline">
            Back to clinic appointments
          </Link>
        </div>
      </div>
    </ClinicShell>
  );
}
