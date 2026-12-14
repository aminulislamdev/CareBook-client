import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { DoctorProfileView } from "@/components/doctors/DoctorProfileView";
import { PublicShell } from "@/components/layouts/PublicShell";
import { addDaysToDhakaDateKey, toDhakaDateKey } from "@/lib/datetime/dhaka";
import type { AvailabilitySlot, DoctorPublic } from "@/types/api";

export const metadata: Metadata = {
  title: "Doctor profile — ForCareBook",
  description: "Verified doctor profile and upcoming appointment times."
};

// The rewrite in next.config.ts only applies to browser requests; server
// components need the absolute Express origin.
const API_ORIGIN = process.env.API_URL ?? "http://localhost:8000";

type DoctorProfilePageProps = {
  params: Promise<{ slug: string }>;
};

export default async function DoctorProfilePage({ params }: DoctorProfilePageProps) {
  const { slug } = await params;

  // The date range must reflect the current request.
  await connection();

  const from = toDhakaDateKey(new Date());
  const to = addDaysToDhakaDateKey(from, 7);
  const encodedId = encodeURIComponent(slug);

  const [doctorResponse, availabilityResponse] = await Promise.all([
    fetch(`${API_ORIGIN}/api/v1/doctors/${encodedId}`, { cache: "no-store" }),
    fetch(
      `${API_ORIGIN}/api/v1/doctors/${encodedId}/availability?from=${from}&to=${to}`,
      { cache: "no-store" }
    )
  ]);

  // An unknown or malformed id has no published profile and no booking.
  if (doctorResponse.status === 404 || doctorResponse.status === 400) {
    notFound();
  }
  if (!doctorResponse.ok) {
    throw new Error(`Doctor profile request failed with status ${doctorResponse.status}`);
  }

  const { data: doctor } = (await doctorResponse.json()) as { data: DoctorPublic };

  let slots: AvailabilitySlot[] = [];
  let availabilityError = false;
  if (availabilityResponse.ok) {
    const payload = (await availabilityResponse.json()) as { data: AvailabilitySlot[] };
    slots = payload.data ?? [];
  } else {
    // Keep the profile usable and let the client retry just the unavailable part.
    availabilityError = true;
  }

  return (
    <PublicShell>
      <DoctorProfileView
        doctor={doctor}
        slots={slots}
        from={from}
        to={to}
        availabilityError={availabilityError}
      />
    </PublicShell>
  );
}
