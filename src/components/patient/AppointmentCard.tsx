import Link from "next/link";
import { CalendarDays, MapPin, Stethoscope } from "lucide-react";
import { AppointmentStatusBadge } from "@/components/patient/AppointmentStatusBadge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDhakaDate, formatDhakaTime, toDhakaDateKey } from "@/lib/datetime/dhaka";
import type { AppointmentSummary } from "@/types/api";

export function AppointmentCard({
  appointment,
  href
}: {
  appointment: AppointmentSummary;
  href: string;
}) {
  const dateKey = toDhakaDateKey(appointment.startAt);

  return (
    <Link href={href} className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-600)]">
      <Card className="h-full transition hover:border-[var(--color-brand-300)] hover:shadow-sm">
        <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0 pb-3">
          <div className="min-w-0">
            <CardTitle className="flex items-center gap-2 text-base">
              <Stethoscope className="size-4 shrink-0 text-[var(--color-brand-600)]" aria-hidden="true" />
              <span className="truncate">{appointment.doctorName ?? "Doctor"}</span>
            </CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">{appointment.reference}</p>
          </div>
          <AppointmentStatusBadge status={appointment.status} />
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-[var(--color-text-secondary)]">
          <p className="flex items-center gap-2">
            <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
            <span>
              {formatDhakaDate(dateKey)} · {formatDhakaTime(appointment.startAt)} –{" "}
              {formatDhakaTime(appointment.endAt)}
            </span>
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{appointment.clinicName ?? "Independent practice"}</span>
          </p>
          <div className="pt-1">
            <Badge variant="outline" className="text-xs font-normal">
              {appointment.paymentStatus === "paid_at_clinic"
                ? "Paid at clinic"
                : appointment.paymentStatus === "waived"
                  ? "Fee waived"
                  : "Pay at clinic"}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
