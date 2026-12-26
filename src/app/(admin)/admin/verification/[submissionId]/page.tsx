import { API_ORIGIN } from "@/lib/api/origin";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/layouts/AdminShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/require-role";
import type { VerificationDetail } from "@/types/api";

export const metadata: Metadata = { title: "Verification detail — ForCareBook" };

export default async function AdminVerificationDetailPage({
  params
}: {
  params: Promise<{ submissionId: string }>;
}) {
  const { submissionId } = await params;
  await requireRole("admin", `/admin/verification/${submissionId}`);
  const cookie = (await headers()).get("cookie") ?? "";

  const response = await fetch(
    `${API_ORIGIN}/api/v1/admin/doctors/${submissionId}/verification`,
    { cache: "no-store", headers: { cookie } }
  );
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error(`Verification lookup failed with status ${response.status}`);
  const { data } = (await response.json()) as { data: VerificationDetail };

  return (
    <AdminShell>
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">{data.displayName ?? "Doctor verification"}</h1>
        <p className="mt-1 text-sm text-muted-foreground">Status: {data.verificationStatus}</p>

        <Card className="mt-6">
          <CardHeader><CardTitle className="text-base">Profile</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Bio: {data.bio ?? "—"}</p>
            <p>Qualifications: {data.qualifications.length}</p>
            <p>Booking mode: {data.defaultBookingMode ?? "—"}</p>
            {data.rejectionReason !== null ? <p>Rejection reason: {data.rejectionReason}</p> : null}
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader><CardTitle className="text-base">Documents ({data.documents.length})</CardTitle></CardHeader>
          <CardContent>
            {data.documents.length === 0 ? (
              <p className="text-sm text-muted-foreground">No documents uploaded.</p>
            ) : (
              <ul className="divide-y text-sm">
                {data.documents.map((doc) => (
                  <li key={doc.id} className="py-2">{doc.fileName} — {doc.status}</li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <div className="mt-6">
          <Link href="/admin/verification" className="text-sm text-[var(--color-text-brand)] underline">
            Back to verification queue
          </Link>
        </div>
      </div>
    </AdminShell>
  );
}
