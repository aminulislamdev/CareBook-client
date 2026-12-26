import { API_ORIGIN } from "@/lib/api/origin";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { AdminShell } from "@/components/layouts/AdminShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/require-role";
import type { AdminDashboardMetrics } from "@/types/api";

export const metadata: Metadata = { title: "Admin overview — ForCareBook" };

export default async function AdminOverviewPage() {
  await requireRole("admin", "/admin");
  const cookie = (await headers()).get("cookie") ?? "";
  const response = await fetch(`${API_ORIGIN}/api/v1/admin/dashboard`, {
    cache: "no-store",
    headers: { cookie }
  });
  if (!response.ok) throw new Error(`Dashboard lookup failed with status ${response.status}`);
  const { data } = (await response.json()) as { data: AdminDashboardMetrics };

  const tiles = [
    { label: "Users", value: data.usersTotal, href: "/admin/users" },
    { label: "Verified doctors", value: (data.doctorsByVerification.verified ?? 0).toString(), href: "/admin/verification" },
    { label: "Clinics", value: data.clinicsTotal.toString(), href: "/admin/clinics" },
    { label: "Pending booking requests", value: data.pendingRequests.toString(), href: "/admin/reports" },
    { label: "Pending verifications", value: data.pendingVerifications.toString(), href: "/admin/verification" },
    { label: "Open complaints", value: data.complaintsOpen.toString(), href: "/admin/complaints" }
  ];

  return (
    <AdminShell>
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">Administration</h1>
        <p className="mt-1 text-sm text-muted-foreground">Platform operations at a glance.</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tiles.map((tile) => (
            <Link key={tile.label} href={tile.href}>
              <Card className="transition hover:border-[var(--color-brand-300)]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {tile.label}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-semibold tabular-nums">{tile.value}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="text-base">Appointments by status</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-2 text-sm sm:grid-cols-2">
              {Object.entries(data.appointmentsByStatus).map(([status, count]) => (
                <li key={status} className="flex justify-between rounded-lg border px-3 py-2">
                  <span>{status.replace(/_/g, " ")}</span>
                  <strong className="tabular-nums">{count}</strong>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
