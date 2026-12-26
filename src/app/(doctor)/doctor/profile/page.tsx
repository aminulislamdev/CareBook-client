"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { ProviderShell } from "@/components/layouts/ProviderShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, apiRequest } from "@/lib/api/client";

type DoctorProfile = {
  id: string;
  displayName: string;
  bio: string | null;
  qualifications: Array<{ degree: string; institution: string | null; year: number | null }>;
  independentPractice: {
    name: string;
    address: { line1: string; area: string; city: string; district: string; postalCode: string | null };
    contactPhone: string;
    active: boolean;
  } | null;
  defaultBookingMode: "instant" | "approval";
  consultationFeeMinor: number | null;
  verificationStatus: string;
  revision: number;
};

export default function DoctorProfilePage() {
  const [profile, setProfile] = useState<DoctorProfile | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const result = await apiRequest<{ data: DoctorProfile }>("/doctors/me");
      setProfile(result.data);
      setDisplayName(result.data.displayName);
      setBio(result.data.bio ?? "");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not load profile.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (profile === null) return;
    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const result = await apiRequest<{ data: DoctorProfile }>("/doctors/me", {
        method: "PATCH",
        body: {
          displayName: displayName.trim(),
          bio: bio.trim() || null,
          revision: profile.revision
        }
      });
      setProfile(result.data);
      setSuccess(true);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not save changes.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ProviderShell>
      <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">Professional profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Keep your public doctor profile accurate and up to date.
        </p>

        {error !== null ? (
          <p role="alert" className="mt-4 text-sm text-destructive">
            {error}
          </p>
        ) : null}

        {profile === null ? (
          <p className="mt-6 text-sm text-muted-foreground">Loading…</p>
        ) : (
          <form onSubmit={save} className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Profile details (revision {profile.revision})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="displayName">Display name</Label>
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
                  <Label htmlFor="bio">Biography</Label>
                  <Textarea
                    id="bio"
                    rows={5}
                    maxLength={2000}
                    value={bio}
                    onChange={(event) => setBio(event.target.value)}
                  />
                </div>
                {success ? (
                  <p className="flex items-center gap-2 text-sm text-emerald-700">
                    <CheckCircle2 className="size-4" aria-hidden="true" />
                    Profile saved.
                  </p>
                ) : null}
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving…" : "Save profile"}
                </Button>
              </CardContent>
            </Card>
          </form>
        )}
      </div>
    </ProviderShell>
  );
}
