"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { AdminShell } from "@/components/layouts/AdminShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ApiError, apiRequest } from "@/lib/api/client";
import type { PageMeta, VerificationQueueEntry } from "@/types/api";

export default function AdminVerificationQueuePage() {
  const [items, setItems] = useState<VerificationQueueEntry[]>([]);
  const [status, setStatus] = useState("pending");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const result = await apiRequest<{ data: VerificationQueueEntry[]; meta: PageMeta }>(
        `/admin/verification-queue?status=${status}&pageSize=50`
      );
      setItems(result.data);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not load queue.");
    }
  }, [status]);

  useEffect(() => {
    void load();
  }, [load]);

  async function decide(doctorId: string, decision: "approve" | "reject" | "revoke") {
    const reason =
      decision === "approve"
        ? null
        : window.prompt(`Reason for ${decision}:`);
    if (decision !== "approve" && (reason === null || reason.trim().length === 0)) return;

    setError(null);
    try {
      await apiRequest(`/admin/doctors/${doctorId}/verification/decision`, {
        method: "POST",
        body: { decision, ...(reason === null ? {} : { reason: reason.trim() }) }
      });
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Decision failed.");
    }
  }

  return (
    <AdminShell>
      <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Doctor verification</h1>
            <p className="mt-1 text-sm text-muted-foreground">Review credential submissions.</p>
          </div>
          <div className="flex gap-2">
            {["pending", "verified", "rejected", "revoked"].map((item) => (
              <Button
                key={item}
                type="button"
                size="sm"
                variant={status === item ? "default" : "outline"}
                onClick={() => setStatus(item)}
              >
                {item}
              </Button>
            ))}
          </div>
        </div>

        {error !== null ? (
          <p role="alert" className="flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="size-4" aria-hidden="true" />
            {error}
          </p>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Submissions ({items.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {items.length === 0 ? (
              <p className="text-sm text-muted-foreground">No submissions with this status.</p>
            ) : (
              <ul className="divide-y text-sm">
                {items.map((entry) => (
                  <li key={entry.doctorId} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <Link href={`/admin/verification/${entry.doctorId}`} className="font-medium underline">
                        {entry.displayName}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {entry.verificationStatus} · {entry.submittedAt ?? "No submission date"}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {entry.verificationStatus === "pending" ? (
                        <>
                          <Button type="button" size="sm" onClick={() => void decide(entry.doctorId, "approve")}>
                            Approve
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            onClick={() => void decide(entry.doctorId, "reject")}
                          >
                            Reject
                          </Button>
                        </>
                      ) : null}
                      {entry.verificationStatus === "verified" ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          onClick={() => void decide(entry.doctorId, "revoke")}
                        >
                          Revoke
                        </Button>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
