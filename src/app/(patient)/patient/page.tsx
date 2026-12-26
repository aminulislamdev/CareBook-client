import { API_ORIGIN } from "@/lib/api/origin";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { CalendarDays, Search } from "lucide-react";
import { AppointmentCard } from "@/components/patient/AppointmentCard";
import { PatientShell } from "@/components/layouts/PatientShell";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/auth/require-role";
import type { AppointmentSummary, PageMeta } from "@/types/api";

export const metadata: Metadata = {
  title: "Patient overview — ForCareBook",
  description: "Your next appointment and quick actions."
};


export default async function PatientOverviewPage() {
  await requireRole("patient", "/patient");

  const cookie = (await headers()).get("cookie") ?? "";
  let upcoming: AppointmentSummary[] = [];
  let loadFailed = false;

  try {
    const response = await fetch(
      `${API_ORIGIN}/api/v1/appointments?status=pending_approval,confirmed&sort=startAt&pageSize=5`,
      { cache: "no-store", headers: { cookie } }
    );
    if (response.ok) {
      const payload = (await response.json()) as { data: AppointmentSummary[]; meta: PageMeta };
      upcoming = payload.data;
    } else {
      loadFailed = true;
    }
  } catch {
    loadFailed = true;
  }

  return (
    <PatientShell>
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Your appointments</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage upcoming visits and review your history.
            </p>
          </div>
          <Button asChild>
            <Link href="/doctors">
              <Search className="size-4" aria-hidden="true" />
              Find a doctor
            </Link>
          </Button>
        </div>

        <section className="mt-8" aria-labelledby="upcoming-heading">
          <div className="flex items-center justify-between">
            <h2 id="upcoming-heading" className="flex items-center gap-2 text-lg font-semibold">
              <CalendarDays className="size-5 text-[var(--color-brand-600)]" aria-hidden="true" />
              Upcoming
            </h2>
            <Link href="/patient/appointments" className="text-sm font-medium text-[var(--color-text-brand)] underline">
              View all
            </Link>
          </div>

          {loadFailed ? (
            <p role="alert" className="mt-4 rounded-xl border bg-card p-6 text-sm text-muted-foreground">
              We couldn&apos;t load your appointments right now.{" "}
              <Link href="/patient/appointments" className="underline">
                Try again
              </Link>
              .
            </p>
          ) : upcoming.length === 0 ? (
            <div className="mt-4 rounded-xl border bg-card p-8 text-center">
              <h3 className="text-base font-semibold">No upcoming appointments</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Book a verified doctor to see your visits here.
              </p>
              <Button asChild className="mt-4">
                <Link href="/doctors">Search doctors</Link>
              </Button>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {upcoming.map((item) => (
                <AppointmentCard
                  key={item.id}
                  appointment={item}
                  href={`/patient/appointments/${item.id}`}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </PatientShell>
  );
}
