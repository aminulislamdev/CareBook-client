"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { AppointmentStatusBadge } from "@/components/patient/AppointmentStatusBadge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ApiError, apiRequest } from "@/lib/api/client";
import type { Appointment, AppointmentStatus } from "@/types/api";

type Props = {
  appointment: Appointment;
  mode: "request" | "appointment";
};

export function DoctorAppointmentActions({ appointment, mode }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  async function act(action: "approve" | "reject" | "complete" | "no-show" | "cancel") {
    setBusy(action);
    setError(null);

    try {
      const path = `/appointments/${appointment.id}/${action}`;
      const body =
        action === "approve" || action === "complete" || action === "no-show"
          ? { revision: appointment.revision }
          : { reason: reason.trim() || undefined };

      await apiRequest(path, { method: "POST", body });
      setReason("");
      router.refresh();
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? (caught.problem.detail ?? caught.problem.title)
          : "The action could not be completed. Try again."
      );
    } finally {
      setBusy(null);
    }
  }

  const status: AppointmentStatus = appointment.status;

  return (
    <div className="mt-4 space-y-3 border-t pt-4">
      <div className="flex flex-wrap items-center gap-2">
        <AppointmentStatusBadge status={status} />
        <span className="text-xs text-muted-foreground">Revision {appointment.revision}</span>
      </div>

      {mode === "request" && status === "pending_approval" ? (
        <>
          <Button
            type="button"
            size="sm"
            disabled={busy !== null}
            onClick={() => void act("approve")}
          >
            {busy === "approve" ? "Approving…" : "Approve request"}
          </Button>
          <div className="space-y-2">
            <Label htmlFor={`reason-${appointment.id}`}>Decline reason (optional)</Label>
            <Textarea
              id={`reason-${appointment.id}`}
              rows={2}
              maxLength={500}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </div>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={busy !== null}
            onClick={() => void act("reject")}
          >
            {busy === "reject" ? "Declining…" : "Decline request"}
          </Button>
        </>
      ) : null}

      {mode === "appointment" && status === "confirmed" ? (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={busy !== null}
            onClick={() => void act("complete")}
          >
            {busy === "complete" ? "Saving…" : "Mark completed"}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={busy !== null}
            onClick={() => void act("no-show")}
          >
            {busy === "no-show" ? "Saving…" : "Mark no-show"}
          </Button>
        </div>
      ) : null}

      {(status === "confirmed" || status === "pending_approval") ? (
        <div className="space-y-2">
          <Label htmlFor={`cancel-reason-${appointment.id}`}>Cancellation reason</Label>
          <Textarea
            id={`cancel-reason-${appointment.id}`}
            rows={2}
            maxLength={500}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={busy !== null || reason.trim().length === 0}
            onClick={() => void act("cancel")}
          >
            {busy === "cancel" ? "Cancelling…" : "Cancel appointment"}
          </Button>
        </div>
      ) : null}

      {error !== null ? (
        <p role="alert" className="flex items-center gap-2 text-sm text-destructive">
          <AlertCircle className="size-4" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  );
}
