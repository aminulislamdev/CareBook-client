"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Building2, CalendarDays, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiError, apiRequest } from "@/lib/api/client";
import {
  formatDateKeyWeekday,
  formatDhakaDate,
  formatDhakaTime,
  toDhakaDateKey
} from "@/lib/datetime/dhaka";
import type { DoctorPublic } from "@/types/api";

export type BookingReviewViewProps = {
  doctor: DoctorPublic;
  doctorId: string;
  startAt: string;
  endAt: string;
  slotKey: string;
};

type DialogState =
  | { kind: "slot_taken" }
  | { kind: "duplicate" }
  | { kind: "window_closed" }
  | null;

function initials(name: string): string {
  return name
    .replace(/^Dr\.?\s*/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function Dialog({
  title,
  description,
  onClose,
  children
}: {
  title: string;
  description: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const focusables = () =>
      Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>("button, a[href]") ?? []
      ).filter((element) => !element.hasAttribute("disabled"));

    focusables()[0]?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") {
        return;
      }
      const items = focusables();
      if (items.length === 0) {
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      previous?.focus();
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-dialog-title"
        aria-describedby="booking-dialog-description"
        className="w-full max-w-md rounded-xl bg-card p-6 shadow-xl"
      >
        <h2 id="booking-dialog-title" className="text-lg font-semibold">
          {title}
        </h2>
        <p id="booking-dialog-description" className="mt-2 text-sm text-muted-foreground">
          {description}
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-2">{children}</div>
      </div>
    </div>
  );
}

export function BookingReviewView({
  doctor,
  doctorId,
  startAt,
  endAt,
  slotKey
}: BookingReviewViewProps) {
  const router = useRouter();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<DialogState>(null);

  useEffect(() => {
    setIdempotencyKey(crypto.randomUUID());
    headingRef.current?.focus();
  }, []);

  const closeDialog = useCallback(() => setDialog(null), []);

  const dateKey = toDhakaDateKey(startAt);
  const location =
    doctor.clinics[0]?.name ??
    (doctor.independentPractice?.active ? doctor.independentPractice.name : "Independent practice");

  async function confirm() {
    if (idempotencyKey === null || submitting) {
      return;
    }

    setSubmitting(true);
    setInlineError(null);

    try {
      // Most seeded doctors have a clinic and no active independent practice;
      // the API requires clinicId in that case.
      // TODO(UR-LOC-01): let patients choose a location when a doctor has several.
      const clinicId =
        doctor.independentPractice?.active !== true && doctor.clinics.length === 1
          ? doctor.clinics[0].id
          : undefined;

      const result = await apiRequest<{ data: { id: string } }>("/appointments", {
        method: "POST",
        headers: { "Idempotency-Key": idempotencyKey },
        body: {
          doctorId,
          ...(clinicId === undefined ? {} : { clinicId }),
          startAt,
          endAt,
          policyVersion: "v1"
        }
      });

      router.push(
        `/patient/book/${encodeURIComponent(slotKey)}/review?appointmentId=${encodeURIComponent(result.data.id)}`
      );
    } catch (error) {
      if (error instanceof ApiError) {
        const { status, code } = error.problem;

        if (status === 401) {
          const returnTo = `/patient/book/${encodeURIComponent(slotKey)}`;
          router.push(`/sign-in?returnTo=${encodeURIComponent(returnTo)}`);
          return;
        }
        if (status === 403) {
          router.push("/403");
          return;
        }
        if (
          status === 409 &&
          (code === "SLOT_TAKEN" || code === "APPOINTMENT_SLOT_UNAVAILABLE")
        ) {
          setDialog({ kind: "slot_taken" });
          return;
        }
        if (status === 409 && code === "DUPLICATE_BOOKING") {
          setDialog({ kind: "duplicate" });
          return;
        }
        if (status === 422 && code === "BOOKING_WINDOW_CLOSED") {
          setDialog({ kind: "window_closed" });
          return;
        }
        setInlineError(error.problem.detail ?? error.problem.title);
        return;
      }

      setInlineError("We couldn't confirm the booking. Nothing was changed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const confirmButton = (
    <Button
      type="button"
      className="w-full"
      onClick={confirm}
      disabled={submitting || idempotencyKey === null}
      aria-busy={submitting}
    >
      {submitting ? "Confirming…" : "Confirm booking"}
    </Button>
  );

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-28 pt-6 sm:px-6 lg:pb-10">
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-brand-700)]">
        Step 1 of 2
      </p>
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="mt-1 text-2xl font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-600)]"
      >
        Review your appointment
      </h1>

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <section aria-labelledby="doctor-summary-heading" className="rounded-xl border bg-card p-5">
            <h2 id="doctor-summary-heading" className="sr-only">
              Doctor
            </h2>
            <div className="flex items-start gap-3">
              <div
                aria-hidden="true"
                className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-50)] text-base font-semibold text-[var(--color-brand-700)]"
              >
                {initials(doctor.displayName)}
              </div>
              <div className="min-w-0">
                <p className="text-lg font-semibold">{doctor.displayName}</p>
                <p className="mt-0.5 text-sm text-[var(--color-text-secondary)]">
                  {doctor.specialties.map((specialty) => specialty.name).join(", ") ||
                    "General practice"}
                </p>
                <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                  <Building2 className="size-4 shrink-0" aria-hidden="true" />
                  <span className="truncate" title={location}>
                    {location}
                  </span>
                </p>
              </div>
            </div>
          </section>

          <section aria-labelledby="when-heading" className="rounded-xl border bg-card p-5">
            <h2 id="when-heading" className="flex items-center gap-2 text-sm font-semibold">
              <CalendarDays className="size-4" aria-hidden="true" />
              Date and time
            </h2>
            <p className="mt-4 text-sm text-[var(--color-text-secondary)]">
              <span className="font-semibold">{formatDateKeyWeekday(dateKey)}</span>,{" "}
              {formatDhakaDate(dateKey)}
            </p>
            <p className="mt-1 text-xl font-semibold tabular-nums">
              {formatDhakaTime(startAt)} – {formatDhakaTime(endAt)}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Times shown in Asia/Dhaka (GMT+6)
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-50)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-brand-700)]">
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              {doctor.bookingMode === "instant" ? "Instant booking" : "Requires approval"}
            </p>
          </section>

          <section aria-labelledby="policy-heading" className="rounded-xl border bg-card p-5">
            <h2 id="policy-heading" className="text-sm font-semibold">
              Payment and policy
            </h2>
            {/* TODO(UR-PAY-01): show the consultation fee once payments are approved. */}
            <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
              Pay at clinic on arrival
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              <Link href="/legal/terms" className="underline hover:text-foreground">
                Cancellation policy
              </Link>
            </p>
          </section>

          {inlineError !== null ? (
            <div
              role="status"
              aria-live="polite"
              className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-card p-4"
            >
              <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="font-medium">Booking not confirmed</p>
                <p className="mt-1 text-sm text-muted-foreground">{inlineError}</p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={confirm}>
                Retry
              </Button>
            </div>
          ) : null}
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-6 rounded-xl border bg-card p-5">
            <h2 className="text-sm font-semibold">Confirm this slot</h2>
            <p className="mt-2 text-sm tabular-nums text-[var(--color-text-secondary)]">
              {formatDateKeyWeekday(dateKey)}, {formatDhakaDate(dateKey)}
            </p>
            <p className="text-lg font-semibold tabular-nums">{formatDhakaTime(startAt)}</p>
            <div className="mt-4">{confirmButton}</div>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              No payment is taken online.
            </p>
          </div>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-card p-3 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] lg:hidden">
        <div className="mx-auto flex max-w-5xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-muted-foreground">
              {formatDateKeyWeekday(dateKey)}, {formatDhakaDate(dateKey)}
            </p>
            <p className="truncate text-sm font-semibold tabular-nums">
              {formatDhakaTime(startAt)}
            </p>
          </div>
          {confirmButton}
        </div>
      </div>

      {dialog?.kind === "slot_taken" ? (
        <Dialog
          title="That time was just taken"
          description="Someone else booked this slot while you were reviewing. Your doctor and date are unchanged."
          onClose={closeDialog}
        >
          <Button type="button" variant="outline" onClick={closeDialog}>
            Close
          </Button>
          <Button type="button" onClick={() => router.push(`/doctors/${doctorId}`)}>
            Choose another slot
          </Button>
        </Dialog>
      ) : null}

      {dialog?.kind === "duplicate" ? (
        <Dialog
          title="You already have a booking for this slot"
          description="We did not create another appointment."
          onClose={closeDialog}
        >
          <Button type="button" variant="outline" onClick={closeDialog}>
            Close
          </Button>
          <Button type="button" onClick={() => router.push("/patient/appointments")}>
            View my appointments
          </Button>
        </Dialog>
      ) : null}

      {dialog?.kind === "window_closed" ? (
        <Dialog
          title="This slot is no longer available"
          description="The booking window for this request has closed. Nothing was changed."
          onClose={closeDialog}
        >
          <Button type="button" variant="outline" onClick={closeDialog}>
            Close
          </Button>
          <Button type="button" onClick={() => router.push(`/doctors/${doctorId}`)}>
            Choose another slot
          </Button>
        </Dialog>
      ) : null}
    </div>
  );
}
