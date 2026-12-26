import { API_ORIGIN } from "@/lib/api/origin";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { AppointmentCard } from "@/components/patient/AppointmentCard";
import { ClinicShell } from "@/components/layouts/ClinicShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/require-role";
import type { AppointmentSummary, MyClinic, PageMeta } from "@/types/api";

export const metadata: Metadata = { title: "Clinic overview — ForCareBook" };

export default async function ClinicOverviewPage() {
  await requireRole("clinic", "/clinic");
  const cookie = (await headers()).get("cookie") ?? "";
  const init = { cache: "no-store" as const, headers: { cookie } };

  const [clinicResponse, appointmentsResponse] = await Promise.all([
    fetch(`${API_ORIGIN}/api/v1/clinics/me`, init),
    fetch(`${API_ORIGIN}/api/v1/clinics/me/appointments?pageSize=5`, init)
  ]);

  const clinic: MyClinic | null = clinicResponse.ok
    ? ((await clinicResponse.json()) as { data: MyClinic }).data
    : null;
  const appointments: AppointmentSummary[] = appointmentsResponse.ok
    ? ((await appointmentsResponse.json()) as { data: AppointmentSummary[]; meta: PageMeta }).data
    : [];

  return (
    <ClinicShell>
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          {clinic?.name ?? "Clinic overview"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Clinic operations and scoped appointment oversight.
        </p>

        {clinic === null ? (
          <p role="alert" className="mt-6 rounded-xl border bg-card p-6 text-sm text-muted-foreground">
            Your clinic membership could not be verified. Contact an administrator.
          </p>
        ) : (
          <>
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="text-base">Clinic details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1 text-sm text-[var(--color-text-secondary)]">
                <p>{clinic.address.line1}, {clinic.address.area}, {clinic.address.city}</p>
                <p>{clinic.contact.phone}</p>
                <p>Status: {clinic.status} · Verification: {clinic.verificationStatus}</p>
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-base">Upcoming clinic appointments</CardTitle>
                <Button asChild variant="link" size="sm">
                  <Link href="/clinic/appointments">View all</Link>
                </Button>
              </CardHeader>
              <CardContent>
                {appointments.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No appointments at your clinic yet.</p>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {appointments.map((item) => (
                      <AppointmentCard
                        key={item.id}
                        appointment={item}
                        href={`/clinic/appointments/${item.id}`}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </ClinicShell>
  );
}
