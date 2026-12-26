import { API_ORIGIN } from "@/lib/api/origin";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { AppointmentCard } from "@/components/patient/AppointmentCard";
import { ProviderShell } from "@/components/layouts/ProviderShell";
import { requireRole } from "@/lib/auth/require-role";
import type { AppointmentSummary, PageMeta } from "@/types/api";

export const metadata: Metadata = { title: "Requests — ForCareBook" };

export default async function DoctorRequestsPage() {
  await requireRole("doctor", "/doctor/requests");
  const cookie = (await headers()).get("cookie") ?? "";
  const response = await fetch(
    `${API_ORIGIN}/api/v1/appointments?status=pending_approval&sort=startAt&pageSize=50`,
    { cache: "no-store", headers: { cookie } }
  );
  const requests: AppointmentSummary[] = response.ok
    ? ((await response.json()) as { data: AppointmentSummary[]; meta: PageMeta }).data
    : [];

  return (
    <ProviderShell>
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">Booking requests</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Requests awaiting your approval, oldest first.
        </p>
        {requests.length === 0 ? (
          <p className="mt-8 rounded-xl border bg-card p-10 text-center text-sm text-muted-foreground">
            You&apos;re all caught up.
          </p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {requests.map((item) => (
              <AppointmentCard
                key={item.id}
                appointment={item}
                href={`/doctor/requests/${item.id}`}
              />
            ))}
          </div>
        )}
        <div className="mt-6">
          <Link href="/doctor" className="text-sm text-[var(--color-text-brand)] underline">
            Back to overview
          </Link>
        </div>
      </div>
    </ProviderShell>
  );
}
