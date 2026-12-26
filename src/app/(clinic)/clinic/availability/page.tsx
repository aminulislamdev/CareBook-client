import { API_ORIGIN } from "@/lib/api/origin";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { ClinicShell } from "@/components/layouts/ClinicShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/require-role";

export const metadata: Metadata = { title: "Clinic availability — ForCareBook" };

type AvailabilityRow = {
  id: string;
  doctorId: string;
  doctorName: string | null;
  weekday: number;
  startTime: string;
  endTime: string;
  slotDurationMinutes: number;
};

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default async function ClinicAvailabilityPage() {
  await requireRole("clinic", "/clinic/availability");
  const cookie = (await headers()).get("cookie") ?? "";
  const response = await fetch(`${API_ORIGIN}/api/v1/clinics/me/availability`, {
    cache: "no-store",
    headers: { cookie }
  });
  const rules: AvailabilityRow[] = response.ok
    ? ((await response.json()) as { data: AvailabilityRow[] }).data
    : [];

  return (
    <ClinicShell>
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">Doctor availability</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Read-only view of associated doctors&apos; weekly schedules at your clinic.
        </p>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">Weekly rules ({rules.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {rules.length === 0 ? (
              <p className="text-sm text-muted-foreground">No availability rules found.</p>
            ) : (
              <ul className="divide-y text-sm">
                {rules.map((rule) => (
                  <li key={rule.id} className="py-3">
                    <strong>{rule.doctorName ?? rule.doctorId}</strong> · {WEEKDAYS[rule.weekday] ?? rule.weekday}{" "}
                    {rule.startTime}–{rule.endTime} · {rule.slotDurationMinutes} min
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </ClinicShell>
  );
}
