import { API_ORIGIN } from "@/lib/api/origin";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import Link from "next/link";
import { BookingReviewView } from "@/components/patient/BookingReviewView";
import { Button } from "@/components/ui/button";
import { FocusedFlowShell } from "@/components/layouts/FocusedFlowShell";
import { toDhakaDateKey } from "@/lib/datetime/dhaka";
import type { AvailabilitySlot, DoctorPublic, SessionUser } from "@/types/api";

export const metadata: Metadata = {
  title: "Review appointment — ForCareBook",
  description: "Review your selected appointment time before confirming."
};

const OBJECT_ID = /^[0-9a-fA-F]{24}$/;
const ISO_DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

type BookingPageProps = {
  params: Promise<{ slotId: string }>;
};

function isIsoDateTime(value: string): boolean {
  return ISO_DATETIME.test(value) && !Number.isNaN(Date.parse(value));
}

export default async function BookingReviewPage({ params }: BookingPageProps) {
  const { slotId: rawSlotId } = await params;
  await connection();

  let slotKey: string;
  try {
    slotKey = decodeURIComponent(rawSlotId);
  } catch {
    notFound();
  }

  // The first colon separates the ObjectId; ISO timestamps contain more colons.
  const separator = slotKey.indexOf(":");
  if (separator < 0) {
    notFound();
  }

  const doctorId = slotKey.slice(0, separator);
  const timeRange = slotKey.slice(separator + 1);
  const times = timeRange.split("/");
  const [startAt, endAt] = times;

  if (
    times.length !== 2 ||
    !OBJECT_ID.test(doctorId) ||
    !isIsoDateTime(startAt) ||
    !isIsoDateTime(endAt) ||
    Date.parse(endAt) <= Date.parse(startAt)
  ) {
    notFound();
  }

  // The proxy only checks for a cookie; enforce the patient role here.
  const cookieHeader = (await headers()).get("cookie") ?? "";
  const sessionResponse = await fetch(`${API_ORIGIN}/api/v1/auth/me`, {
    cache: "no-store",
    headers: { cookie: cookieHeader }
  });

  if (sessionResponse.status === 401) {
    const returnTo = `/patient/book/${encodeURIComponent(slotKey)}`;
    redirect(`/sign-in?returnTo=${encodeURIComponent(returnTo)}`);
  }

  if (sessionResponse.ok) {
    const { data: session } = (await sessionResponse.json()) as { data: SessionUser };
    if (session.role !== "patient") {
      return (
        <FocusedFlowShell title="Book appointment" backHref="/doctors">
          <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
            <div className="rounded-xl border bg-card p-10 text-center">
              <h1 className="text-xl font-semibold">You don&apos;t have access to this page</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Only patients can book appointments.
              </p>
              <Button asChild className="mt-6">
                <Link href="/doctors">Search doctors</Link>
              </Button>
            </div>
          </div>
        </FocusedFlowShell>
      );
    }
  }

  if (!sessionResponse.ok) {
    throw new Error(`Session lookup failed with status ${sessionResponse.status}`);
  }

  const response = await fetch(`${API_ORIGIN}/api/v1/doctors/${encodeURIComponent(doctorId)}`, {
    cache: "no-store"
  });

  if (response.status === 400 || response.status === 404) {
    notFound();
  }
  if (!response.ok) {
    throw new Error(`Doctor lookup failed with status ${response.status}`);
  }

  const { data: doctor } = (await response.json()) as { data: DoctorPublic };

  const dateKey = toDhakaDateKey(startAt);
  const availabilityResponse = await fetch(
    `${API_ORIGIN}/api/v1/doctors/${encodeURIComponent(doctorId)}/availability?from=${dateKey}&to=${dateKey}`,
    { cache: "no-store" }
  );

  if (availabilityResponse.status === 400 || availabilityResponse.status === 404) {
    notFound();
  }
  if (!availabilityResponse.ok) {
    throw new Error(`Availability lookup failed with status ${availabilityResponse.status}`);
  }

  const { data: slots } = (await availabilityResponse.json()) as { data: AvailabilitySlot[] };
  const selectedSlot = slots.find(
    (slot) => slot.startAt === new Date(startAt).toISOString() && slot.endAt === new Date(endAt).toISOString()
  );

  if (selectedSlot === undefined) {
    notFound();
  }

  return (
    <FocusedFlowShell title="Book appointment" backHref={`/doctors/${doctorId}`}>
      <BookingReviewView
        doctor={doctor}
        doctorId={doctorId}
        startAt={startAt}
        endAt={endAt}
        slotKey={slotKey}
        bookingMode={selectedSlot.bookingMode}
      />
    </FocusedFlowShell>
  );
}
