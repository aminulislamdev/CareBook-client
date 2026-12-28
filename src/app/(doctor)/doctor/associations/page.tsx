"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Building2 } from "lucide-react";
import { ProviderShell } from "@/components/layouts/ProviderShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, apiRequest } from "@/lib/api/client";

type AssociationInvitation = {
  membershipId: string;
  clinicId: string;
  clinicName: string;
  status: string;
  createdAt: string;
};

export default function DoctorAssociationsPage() {
  const [invitations, setInvitations] = useState<AssociationInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiRequest<{ data: AssociationInvitation[] }>(
        "/doctors/me/associations"
      );
      setInvitations(result.data);
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? (caught.problem.detail ?? caught.problem.title)
          : "Could not load clinic invitations."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function decide(membershipId: string, decision: "accept" | "decline") {
    setBusyId(membershipId);
    setError(null);
    setNotice(null);
    try {
      await apiRequest(`/doctors/me/associations/${membershipId}/decision`, {
        method: "POST",
        body: { decision }
      });
      setNotice(
        decision === "accept"
          ? "Association accepted. Your availability at this clinic can now be managed."
          : "Association declined."
      );
      await load();
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? (caught.problem.detail ?? caught.problem.title)
          : "Could not process the invitation."
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <ProviderShell>
      <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Clinic invitations</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            A clinic association becomes active only after you accept it.
          </p>
        </div>

        {error !== null ? (
          <p role="alert" className="flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="size-4" aria-hidden="true" />
            {error}
          </p>
        ) : null}
        {notice !== null ? (
          <p className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-800">
            {notice}
          </p>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pending invitations</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-24 w-full rounded-lg" />
            ) : invitations.length === 0 ? (
              <p className="text-sm text-muted-foreground">No pending clinic invitations.</p>
            ) : (
              <ul className="divide-y text-sm">
                {invitations.map((invitation) => (
                  <li
                    key={invitation.membershipId}
                    className="flex flex-wrap items-center justify-between gap-3 py-4"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <Building2 className="size-4 text-[var(--color-brand-600)]" aria-hidden="true" />
                      {invitation.clinicName}
                    </span>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        disabled={busyId !== null}
                        onClick={() => void decide(invitation.membershipId, "accept")}
                      >
                        {busyId === invitation.membershipId ? "Saving…" : "Accept"}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={busyId !== null}
                        onClick={() => void decide(invitation.membershipId, "decline")}
                      >
                        Decline
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </ProviderShell>
  );
}
