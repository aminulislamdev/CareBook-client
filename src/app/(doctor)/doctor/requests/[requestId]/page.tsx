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

export const metadata: Metadata = { title: "Booking request — ForCareBook" };

export default async function DoctorRequestDetailPage({
  params
}: {
  params: Promise<{ requestId: string }>;
}) {
  const { requestId } = await params;
  await requireRole("doctor", `/doctor/requests/${requestId}`);
  const cookie = (await headers()).get("cookie") ?? "";

  const response = await fetch(`${API_ORIGIN}/api/v1/appointments/${requestId}`, {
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
        <h1 className="mt-1 text-2xl font-semibold">Booking request</h1>
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">Appointment details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Patient: {data.patientName ?? "Patient"}</p>
            <p className="tabular-nums">
              {formatDhakaDate(dateKey)}, {formatDhakaTime(data.startAt)} – {formatDhakaTime(data.endAt)}
            </p>
            <p>Location: {data.location.name}</p>
            <p>Contact phone: {data.location.contactPhone}</p>
            {data.expiresAt !== null ? (
              <p className="tabular-nums">
                Decision window ends: {formatDhakaDate(toDhakaDateKey(data.expiresAt))},{" "}
                {formatDhakaTime(data.expiresAt)}
              </p>
            ) : null}
            <div className="pt-2">
              <AppointmentStatusBadge status={data.status} />
            </div>
            <DoctorAppointmentActions appointment={data} mode="request" />
          </CardContent>
        </Card>
        <div className="mt-6">
          <Link href="/doctor/requests" className="text-sm text-[var(--color-text-brand)] underline">
            Back to requests
          </Link>
        </div>
      </div>
    </ProviderShell>
  );
}
