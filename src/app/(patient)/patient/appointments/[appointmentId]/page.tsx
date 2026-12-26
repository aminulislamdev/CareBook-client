import { API_ORIGIN } from "@/lib/api/origin";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { CalendarDays, MapPin, Stethoscope } from "lucide-react";
import { AppointmentStatusBadge } from "@/components/patient/AppointmentStatusBadge";
import { PatientShell } from "@/components/layouts/PatientShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDhakaDate, formatDhakaTime, toDhakaDateKey } from "@/lib/datetime/dhaka";
import { requireRole } from "@/lib/auth/require-role";
import type { Appointment } from "@/types/api";

export const metadata: Metadata = {
  title: "Appointment details — ForCareBook",
  description: "Your appointment summary and status."
};

const OBJECT_ID = /^[0-9a-fA-F]{24}$/;

type Props = { params: Promise<{ appointmentId: string }> };

export default async function PatientAppointmentDetailPage({ params }: Props) {
  const { appointmentId } = await params;
  await connection();

  if (!OBJECT_ID.test(appointmentId)) {
    notFound();
  }

  await requireRole("patient", `/patient/appointments/${appointmentId}`);

  const cookie = (await headers()).get("cookie") ?? "";
  const response = await fetch(`${API_ORIGIN}/api/v1/appointments/${appointmentId}`, {
    cache: "no-store",
    headers: { cookie }
  });

  if (response.status === 404) {
    notFound();
  }
  if (!response.ok) {
    throw new Error(`Appointment lookup failed with status ${response.status}`);
  }

  const { data: appointment } = (await response.json()) as { data: Appointment };
  const dateKey = toDhakaDateKey(appointment.startAt);

  return (
    <PatientShell>
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-brand-700)]">
              Booking {appointment.reference}
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">Appointment details</h1>
          </div>
          <AppointmentStatusBadge status={appointment.status} />
        </div>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Stethoscope className="size-4 text-[var(--color-brand-600)]" aria-hidden="true" />
              {appointment.doctorName ?? "Doctor"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <p className="flex items-center gap-2">
              <CalendarDays className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="tabular-nums">
                {formatDhakaDate(dateKey)}, {formatDhakaTime(appointment.startAt)} –{" "}
                {formatDhakaTime(appointment.endAt)} (Asia/Dhaka)
              </span>
            </p>
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span>
                <strong className="font-medium">{appointment.location.name}</strong>
                <br />
                {appointment.location.address.line1}, {appointment.location.address.area},{" "}
                {appointment.location.address.city}
                <br />
                {appointment.location.contactPhone}
              </span>
            </p>
            <div className="rounded-lg bg-[var(--color-brand-50)] p-3 text-[var(--color-brand-700)]">
              Pay at clinic on arrival. No online payment is taken.
              {appointment.consultationFeeMinor !== null
                ? ` Consultation fee: ${appointment.consultationFeeMinor / 100} BDT (informational).`
                : ""}
            </div>
            {appointment.status === "pending_approval" && appointment.expiresAt !== null ? (
              <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-800">
                Awaiting the doctor&apos;s decision until{" "}
                {formatDhakaDate(toDhakaDateKey(appointment.expiresAt))},{" "}
                {formatDhakaTime(appointment.expiresAt)}.
              </p>
            ) : null}
            {appointment.declineReason !== null ? (
              <p className="rounded-lg border p-3">Decline reason: {appointment.declineReason}</p>
            ) : null}
            {appointment.cancellationReason !== null ? (
              <p className="rounded-lg border p-3">
                Cancellation reason: {appointment.cancellationReason}
              </p>
            ) : null}
            {appointment.rescheduledToId !== null ? (
              <p className="rounded-lg border p-3">
                This appointment was rescheduled.{" "}
                <Link
                  href={`/patient/appointments/${appointment.rescheduledToId}`}
                  className="underline"
                >
                  View the new appointment
                </Link>
                .
              </p>
            ) : null}
          </CardContent>
        </Card>

        {appointment.statusHistory !== undefined && appointment.statusHistory.length > 0 ? (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-base">Status history</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-3 text-sm">
                {appointment.statusHistory.map((entry, index) => (
                  <li key={`${entry.createdAt}-${index}`} className="flex justify-between gap-4">
                    <span>
                      {entry.fromStatus === null ? "Created" : `${entry.fromStatus} → `}
                      {entry.toStatus} ({entry.actorRole})
                      {entry.reason !== null ? ` — ${entry.reason}` : ""}
                    </span>
                    <time className="shrink-0 text-muted-foreground tabular-nums">
                      {formatDhakaDate(toDhakaDateKey(entry.createdAt))},{" "}
                      {formatDhakaTime(entry.createdAt)}
                    </time>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        ) : null}

        <div className="mt-6">
          <Button asChild variant="outline">
            <Link href="/patient/appointments">Back to my appointments</Link>
          </Button>
        </div>
      </div>
    </PatientShell>
  );
}
