import { API_ORIGIN } from "@/lib/api/origin";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { CheckCircle2, Clock3, MapPin } from "lucide-react";
import { AppointmentStatusBadge } from "@/components/patient/AppointmentStatusBadge";
import { FocusedFlowShell } from "@/components/layouts/FocusedFlowShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatDhakaDate, formatDhakaTime, toDhakaDateKey } from "@/lib/datetime/dhaka";
import type { Appointment } from "@/types/api";

export const metadata: Metadata = {
  title: "Booking outcome — ForCareBook",
  description: "Your appointment request outcome and booking reference."
};

const OBJECT_ID = /^[0-9a-fA-F]{24}$/;

type Props = {
  params: Promise<{ slotId: string }>;
  searchParams: Promise<{ appointmentId?: string }>;
};

export default async function BookingOutcomePage({ params, searchParams }: Props) {
  const { slotId: rawSlotId } = await params;
  const { appointmentId } = await searchParams;
  await connection();

  if (appointmentId === undefined || !OBJECT_ID.test(appointmentId)) {
    redirect("/patient/appointments");
  }

  let slotKey: string;
  try {
    slotKey = decodeURIComponent(rawSlotId);
  } catch {
    notFound();
  }

  const separator = slotKey.indexOf(":");
  const timeRange = separator >= 0 ? slotKey.slice(separator + 1) : "";
  const times = timeRange.split("/");
  if (
    separator < 0 ||
    times.length !== 2 ||
    !OBJECT_ID.test(slotKey.slice(0, separator)) ||
    Number.isNaN(Date.parse(times[0] ?? "")) ||
    Number.isNaN(Date.parse(times[1] ?? ""))
  ) {
    notFound();
  }

  const cookie = (await headers()).get("cookie") ?? "";
  const sessionResponse = await fetch(`${API_ORIGIN}/api/v1/auth/me`, {
    cache: "no-store",
    headers: { cookie }
  });

  if (sessionResponse.status === 401) {
    redirect(
      `/sign-in?returnTo=${encodeURIComponent(`/patient/book/${encodeURIComponent(slotKey)}/review?appointmentId=${appointmentId}`)}`
    );
  }

  if (!sessionResponse.ok) {
    throw new Error(`Session lookup failed with status ${sessionResponse.status}`);
  }

  const { data: session } = (await sessionResponse.json()) as { data: { role: string } };
  if (session.role !== "patient") {
    redirect("/403");
  }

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
  const confirmed = appointment.status === "confirmed";
  const pending = appointment.status === "pending_approval";

  return (
    <FocusedFlowShell title="Booking outcome" backHref="/patient/appointments">
      <div className="mx-auto w-full max-w-2xl px-4 pb-16 pt-8 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-brand-700)]">
          Step 2 of 2
        </p>

        <Card className="mt-4">
          <CardContent className="p-6 sm:p-8">
            <div className="flex items-start gap-3">
              {confirmed ? (
                <CheckCircle2 className="mt-0.5 size-7 shrink-0 text-emerald-600" aria-hidden="true" />
              ) : (
                <Clock3 className="mt-0.5 size-7 shrink-0 text-amber-600" aria-hidden="true" />
              )}
              <div className="min-w-0 flex-1">
                <h1 className="text-2xl font-semibold tracking-tight">
                  {confirmed
                    ? "Your appointment is confirmed"
                    : pending
                      ? "Your request is pending approval"
                      : "Booking outcome"}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  {confirmed
                    ? "Show your booking reference when you arrive at the clinic."
                    : pending
                      ? "The doctor will review your request. You can follow its status below."
                      : "Open the appointment details to see the current state."}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <AppointmentStatusBadge status={appointment.status} />
              <span className="text-sm font-medium tabular-nums">{appointment.reference}</span>
            </div>

            <dl className="mt-6 space-y-3 border-t pt-5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Doctor</dt>
                <dd className="font-medium text-right">{appointment.doctorName ?? "Doctor"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Location</dt>
                <dd className="flex items-center gap-1 text-right font-medium">
                  <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                  {appointment.location.name}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Date and time</dt>
                <dd className="text-right font-medium tabular-nums">
                  {formatDhakaDate(dateKey)}, {formatDhakaTime(appointment.startAt)} –{" "}
                  {formatDhakaTime(appointment.endAt)}
                </dd>
              </div>
              {pending && appointment.expiresAt !== null ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Response window ends</dt>
                  <dd className="text-right font-medium tabular-nums">
                    {formatDhakaDate(toDhakaDateKey(appointment.expiresAt))},{" "}
                    {formatDhakaTime(appointment.expiresAt)}
                  </dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Payment</dt>
                <dd className="text-right font-medium">Pay at clinic on arrival</dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild>
                <Link href={`/patient/appointments/${appointment.id}`}>View appointment</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/patient/appointments">My appointments</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </FocusedFlowShell>
  );
}
