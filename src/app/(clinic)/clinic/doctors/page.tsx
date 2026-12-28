"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AlertCircle } from "lucide-react";
import { ClinicShell } from "@/components/layouts/ClinicShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, apiRequest } from "@/lib/api/client";
import type { ClinicDoctor } from "@/types/api";

export default function ClinicDoctorsPage() {
  const [doctors, setDoctors] = useState<ClinicDoctor[]>([]);
  const [doctorId, setDoctorId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const result = await apiRequest<{ data: ClinicDoctor[] }>("/clinics/me/doctors");
      setDoctors(result.data);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not load doctors.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function associate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiRequest("/clinics/me/doctors", {
        method: "POST",
        body: { doctorId: doctorId.trim() }
      });
      setDoctorId("");
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not associate doctor.");
    } finally {
      setBusy(false);
    }
  }

  async function endAssociation(id: string) {
    setBusy(true);
    setError(null);
    try {
      await apiRequest(`/clinics/me/doctors/${id}`, {
        method: "PATCH",
        body: { status: "inactive" }
      });
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not end association.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ClinicShell>
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">Associated doctors</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage verified doctors at your clinic.</p>

        {error !== null ? (
          <p role="alert" className="mt-4 flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="size-4" aria-hidden="true" />
            {error}
          </p>
        ) : null}

        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">Associate a verified doctor</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={associate} className="flex flex-wrap items-end gap-3">
              <div className="min-w-64 flex-1 space-y-2">
                <Label htmlFor="doctorId">Doctor user ID</Label>
                <Input
                  id="doctorId"
                  required
                  placeholder="24-character user identifier"
                  value={doctorId}
                  onChange={(event) => setDoctorId(event.target.value)}
                />
              </div>
              <Button type="submit" disabled={busy}>
                Request association
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">Roster ({doctors.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {doctors.length === 0 ? (
              <p className="text-sm text-muted-foreground">No associated doctors yet.</p>
            ) : (
              <ul className="divide-y text-sm">
                {doctors.map((doctor) => (
                  <li key={doctor.membershipId} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <span>
                      <strong>{doctor.displayName}</strong> · verification: {doctor.verificationStatus} ·{" "}
                      {doctor.status === "invited" ? "Awaiting doctor acceptance" : doctor.status}
                    </span>
                    {doctor.status !== "revoked" ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={busy}
                        onClick={() => void endAssociation(doctor.doctorId)}
                      >
                        End association
                      </Button>
                    ) : null}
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
