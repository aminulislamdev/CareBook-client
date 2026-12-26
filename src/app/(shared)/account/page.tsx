"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { SharedShell } from "@/components/layouts/SharedShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, apiRequest } from "@/lib/api/client";
import type { PatientProfile } from "@/types/api";

export default function AccountSettingsPage() {
  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiRequest<{ data: PatientProfile }>("/patients/me");
      setProfile(result.data);
      setDisplayName(result.data.displayName ?? "");
      setPhone(result.data.phone ?? "");
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? (caught.problem.detail ?? caught.problem.title)
          : "Could not load your profile."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const result = await apiRequest<{ data: PatientProfile }>("/patients/me", {
        method: "PATCH",
        body: {
          displayName: displayName.trim(),
          ...(phone.trim().length > 0 ? { phone: phone.trim() } : {})
        }
      });
      setProfile(result.data);
      setSuccess(true);
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? (caught.problem.detail ?? caught.problem.title)
          : "Could not save your changes."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <SharedShell>
      <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">Account settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Keep your contact details up to date.</p>

        {loading ? (
          <Card className="mt-6">
            <CardContent className="p-6 text-sm text-muted-foreground">Loading profile…</CardContent>
          </Card>
        ) : error !== null && profile === null ? (
          <Card className="mt-6">
            <CardContent className="flex items-center justify-between gap-4 p-6 text-sm">
              <span role="alert">{error}</span>
              <Button variant="outline" size="sm" onClick={() => void load()}>
                Retry
              </Button>
            </CardContent>
          </Card>
        ) : (
          <form onSubmit={save} className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Personal details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="displayName">Full name</Label>
                  <Input
                    id="displayName"
                    required
                    minLength={2}
                    maxLength={120}
                    value={displayName}
                    onChange={(event) => setDisplayName(event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Mobile number</Label>
                  <Input
                    id="phone"
                    placeholder="+8801XXXXXXXXX"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Bangladesh mobile number used by the clinic to confirm your booking.
                  </p>
                </div>
                {error !== null ? (
                  <p role="alert" className="text-sm text-destructive">
                    {error}
                  </p>
                ) : null}
                {success ? (
                  <p className="flex items-center gap-2 text-sm text-emerald-700">
                    <CheckCircle2 className="size-4" aria-hidden="true" />
                    Profile saved.
                  </p>
                ) : null}
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving…" : "Save changes"}
                </Button>
              </CardContent>
            </Card>
          </form>
        )}
      </div>
    </SharedShell>
  );
}
