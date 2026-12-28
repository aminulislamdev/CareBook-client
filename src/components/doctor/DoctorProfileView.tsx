"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BadgeCheck, Building2, CalendarClock, MapPin, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api/client";
import { formatDhakaDate, formatDhakaDateTime } from "@/lib/datetime/dhaka";
import { cn } from "@/lib/utils";
import type { AvailabilitySlot, DoctorPublic, SessionUser } from "@/types/api";
import { AvailabilityPicker, buildSlotId } from "./AvailabilityPicker";

export type DoctorProfileViewProps = {
  doctor: DoctorPublic;
  slots: AvailabilitySlot[];
  from: string;
  to: string;
  availabilityError: boolean;
};

function getInitials(name: string): string {
  return name
    .replace(/^Dr\.?\s*/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function qualificationSummary(doctor: DoctorPublic): string {
  return doctor.qualifications
    .map((item) =>
      [item.degree, item.institution, item.year === null ? null : String(item.year)]
        .filter(Boolean)
        .join(" · ")
    )
    .join("; ");
}

function addressLine(practice: NonNullable<DoctorPublic["independentPractice"]>): string {
  const { line1, area, city, district } = practice.address;
  return [line1, area, city, district].filter(Boolean).join(", ");
}

export function DoctorProfileView({
  doctor,
  slots,
  from,
  to,
  availabilityError
}: DoctorProfileViewProps) {
  const router = useRouter();
  const [role, setRole] = useState<SessionUser["role"] | null>(null);
  const [sessionResolved, setSessionResolved] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    apiRequest<{ data: SessionUser }>("/auth/me")
      .then((response) => {
        if (!cancelled) setRole(response.data.role);
      })
      .catch(() => {
        if (!cancelled) setRole(null);
      })
      .finally(() => {
        if (!cancelled) setSessionResolved(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const selectedSlot =
    slots.find((slot) => buildSlotId(doctor.id, slot) === selectedSlotId) ?? null;
  const nextSlot = slots[0] ?? null;
  const activeSlot = selectedSlot ?? nextSlot;
  const bookingPath = activeSlot
    ? `/patient/book/${encodeURIComponent(buildSlotId(doctor.id, activeSlot))}`
    : null;
  // TODO(auth-routes): align with the documented /auth/sign-in route once the
  // web auth routes are restructured; the current route is /sign-in.
  const guestPath = `/sign-in?returnTo=${encodeURIComponent(bookingPath ?? "/doctors")}`;
  const isPrivileged = role === "doctor" || role === "clinic" || role === "admin";

  function bookingButton(className?: string) {
    if (!sessionResolved) {
      return (
        <Button type="button" disabled className={className}>
          Checking availability…
        </Button>
      );
    }
    if (isPrivileged) {
      return (
        <div className={cn("space-y-1", className)}>
          <Button type="button" disabled className="w-full">
            Book appointment
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Booking is not available for this account.
          </p>
        </div>
      );
    }
    if (!bookingPath || !activeSlot) {
      return (
        <Button type="button" disabled className={className}>
          No appointments available
        </Button>
      );
    }
    const href = role === null ? guestPath : bookingPath;
    return (
      <Button asChild className={className}>
        <Link href={href}>Book appointment</Link>
      </Button>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-10">
      <Link href="/doctors" className="text-sm text-[var(--color-text-brand)] hover:underline">
        ← All doctors
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          <header className="rounded-xl border bg-card p-5 sm:p-6">
            <div className="flex items-start gap-4">
              <div
                aria-hidden="true"
                className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-50)] text-base font-semibold text-[var(--color-brand-700)]"
              >
                {getInitials(doctor.displayName)}
              </div>

              <div className="min-w-0 flex-1">
                <h1 className="break-words text-2xl font-semibold leading-tight tracking-tight">
                  {doctor.displayName}
                </h1>

                {doctor.verified ? (
                  <p
                    className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[var(--color-brand-700)]"
                    title="Credentials reviewed by ForCareBook"
                  >
                    <BadgeCheck className="size-4" aria-hidden="true" />
                    Verified
                    <span className="sr-only">Credentials reviewed by ForCareBook</span>
                  </p>
                ) : null}

                <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
                  {doctor.specialties.join(", ") || "General practice"}
                </p>

                {qualificationSummary(doctor) !== "" ? (
                  <p
                    className="mt-1 truncate text-xs text-muted-foreground"
                    title={qualificationSummary(doctor)}
                  >
                    {qualificationSummary(doctor)}
                  </p>
                ) : null}
              </div>
            </div>
          </header>

          {availabilityError ? (
            <section
              aria-labelledby="availability-error-heading"
              className="rounded-xl border bg-card p-6 text-center"
            >
              <h2 id="availability-error-heading" className="font-semibold">
                Availability could not be loaded
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                The profile is available, but appointment times are temporarily unavailable.
              </p>
              <Button type="button" className="mt-4" onClick={() => router.refresh()}>
                <RefreshCw className="size-4" aria-hidden="true" />
                Retry
              </Button>
            </section>
          ) : slots.length === 0 ? (
            <section
              aria-labelledby="no-availability-heading"
              className="rounded-xl border bg-card p-6 text-center"
            >
              <CalendarClock className="mx-auto size-9 text-muted-foreground" aria-hidden="true" />
              <h2 id="no-availability-heading" className="mt-3 font-semibold">
                No upcoming availability
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                This doctor has no bookable appointments in the next seven days.
              </p>
              <Button asChild className="mt-4">
                <Link href="/doctors">Browse other doctors</Link>
              </Button>
            </section>
          ) : (
            <AvailabilityPicker
              doctorId={doctor.id}
              slots={slots}
              from={from}
              to={to}
              selectedSlotId={selectedSlotId}
              onSelectSlot={setSelectedSlotId}
            />
          )}

          <section aria-labelledby="about-heading" className="rounded-xl border bg-card p-5 sm:p-6">
            <h2 id="about-heading" className="text-lg font-semibold">
              About
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
              {doctor.bio ?? "No biography has been published for this doctor."}
            </p>
            {/* TODO(UR-DOC-01): display languages and years of experience when the API exposes them. */}
          </section>

          <section aria-labelledby="clinics-heading" className="rounded-xl border bg-card p-5 sm:p-6">
            <h2 id="clinics-heading" className="text-lg font-semibold">
              Clinics
            </h2>
            {doctor.clinics.length > 0 ? (
              <ul className="mt-3 space-y-3">
                {doctor.clinics.map((clinic) => (
                  <li key={clinic.id} className="flex items-start gap-3 rounded-lg border p-4">
                    <Building2 className="mt-0.5 size-4 shrink-0 text-[var(--color-brand-600)]" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="font-medium">{clinic.name}</p>
                      <p className="mt-0.5 text-sm text-muted-foreground">{clinic.city || "Address not published"}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : doctor.independentPractice?.active ? (
              <div className="mt-3 flex items-start gap-3 rounded-lg border p-4">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[var(--color-brand-600)]" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="font-medium">{doctor.independentPractice.name} (Independent practice)</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {addressLine(doctor.independentPractice)}
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">Independent practice</p>
            )}
          </section>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-xl border bg-card p-5">
            <h2 className="text-lg font-semibold">Book an appointment</h2>

            <div className="mt-4 rounded-lg bg-[var(--color-bg-subtle)] p-4 text-sm">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {selectedSlot ? "Selected time" : "Next available"}
              </p>
              {activeSlot ? (
                <>
                  <p className="mt-1 font-semibold text-[var(--color-text-primary)]">
                    {formatDhakaDateTime(activeSlot.startAt)}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{activeSlot.locationName}</p>
                  <p className="mt-2 text-xs font-medium text-[var(--color-brand-700)]">
                    {activeSlot.bookingMode === "instant" ? "Instant booking" : "Requires approval"}
                  </p>
                </>
              ) : (
                <p className="mt-1 text-muted-foreground">No upcoming availability</p>
              )}
            </div>

            {/* TODO(UR-PAY-01): show the consultation fee once payments are approved. */}

            <div className="mt-4">{bookingButton("w-full")}</div>

            {role === null && sessionResolved && activeSlot ? (
              <p className="mt-2 text-center text-xs text-muted-foreground">
                You will be asked to sign in first.
              </p>
            ) : null}

            <p className="mt-4 text-center text-xs text-muted-foreground">
              Times shown in Asia/Dhaka (GMT+6)
            </p>
          </div>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-card p-3 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-muted-foreground">
              {activeSlot
                ? `${formatDhakaDateTime(activeSlot.startAt)}`
                : "No upcoming availability"}
            </p>
            <p className="truncate text-sm font-semibold">{doctor.displayName}</p>
          </div>
          {bookingButton("shrink-0")}
        </div>
      </div>
    </div>
  );
}
