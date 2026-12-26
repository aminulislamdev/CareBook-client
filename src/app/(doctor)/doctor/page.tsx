import { API_ORIGIN } from "@/lib/api/origin";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { CalendarDays, ClipboardList, ShieldCheck } from "lucide-react";
import { AppointmentCard } from "@/components/patient/AppointmentCard";
import { ProviderShell } from "@/components/layouts/ProviderShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/require-role";
import type { AppointmentSummary, PageMeta } from "@/types/api";

export const metadata: Metadata = {
  title: "Doctor overview — ForCareBook",
  description: "Your upcoming schedule and pending booking requests."
};


type ListResponse = { data: AppointmentSummary[]; meta: PageMeta };

export default async function DoctorOverviewPage() {
  await requireRole("doctor", "/doctor");

  const cookie = (await headers()).get("cookie") ?? "";
  const headersInit = { cookie };

  const [requestsResult, appointmentsResult] = await Promise.all([
    fetch(`${API_ORIGIN}/api/v1/appointments?status=pending_approval&sort=startAt&pageSize=5`, {
      cache: "no-store",
      headers: headersInit
    }),
    fetch(`${API_ORIGIN}/api/v1/appointments?status=confirmed&sort=startAt&pageSize=5`, {
      cache: "no-store",
      headers: headersInit
    })
  ]);

  const requests: AppointmentSummary[] = requestsResult.ok
    ? ((await requestsResult.json()) as ListResponse).data
    : [];
  const appointments: AppointmentSummary[] = appointmentsResult.ok
    ? ((await appointmentsResult.json()) as ListResponse).data
    : [];

  return (
    <ProviderShell>
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">Doctor overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review incoming requests and your confirmed schedule.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-base">
                <ClipboardList className="size-4 text-amber-600" aria-hidden="true" />
                Pending requests ({requests.length})
              </CardTitle>
              <Button asChild variant="link" size="sm">
                <Link href="/doctor/requests">Open queue</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {requests.length === 0 ? (
                <p className="text-sm text-muted-foreground">You&apos;re all caught up.</p>
              ) : (
                <div className="grid gap-3">
                  {requests.map((item) => (
                    <AppointmentCard
                      key={item.id}
                      appointment={item}
                      href={`/doctor/requests/${item.id}`}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-base">
                <CalendarDays className="size-4 text-[var(--color-brand-600)]" aria-hidden="true" />
                Upcoming appointments ({appointments.length})
              </CardTitle>
              <Button asChild variant="link" size="sm">
                <Link href="/doctor/appointments">All appointments</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {appointments.length === 0 ? (
                <p className="text-sm text-muted-foreground">No confirmed appointments yet.</p>
              ) : (
                <div className="grid gap-3">
                  {appointments.map((item) => (
                    <AppointmentCard
                      key={item.id}
                      appointment={item}
                      href={`/doctor/appointments/${item.id}`}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild variant="outline">
            <Link href="/doctor/availability">
              <CalendarDays className="size-4" aria-hidden="true" />
              Manage availability
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/doctor/verification">
              <ShieldCheck className="size-4" aria-hidden="true" />
              Verification status
            </Link>
          </Button>
        </div>
      </div>
    </ProviderShell>
  );
}
