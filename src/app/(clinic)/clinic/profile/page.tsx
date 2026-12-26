"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { ClinicShell } from "@/components/layouts/ClinicShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, apiRequest } from "@/lib/api/client";
import type { MyClinic } from "@/types/api";

export default function ClinicProfilePage() {
  const [clinic, setClinic] = useState<MyClinic | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const result = await apiRequest<{ data: MyClinic }>("/clinics/me");
      setClinic(result.data);
      setName(result.data.name);
      setDescription(result.data.description ?? "");
      setPhone(result.data.contact.phone);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not load clinic.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (clinic === null) return;
    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const result = await apiRequest<{ data: MyClinic }>("/clinics/me", {
        method: "PATCH",
        body: {
          name: name.trim(),
          description: description.trim() || null,
          contact: { phone: phone.trim() },
          revision: clinic.revision
        }
      });
      setClinic(result.data);
      setSuccess(true);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not save changes.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ClinicShell>
      <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">Clinic profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">Maintain your public clinic information.</p>

        {error !== null ? (
          <p role="alert" className="mt-4 text-sm text-destructive">
            {error}
          </p>
        ) : null}

        {clinic === null ? (
          <p className="mt-6 text-sm text-muted-foreground">Loading…</p>
        ) : (
          <form onSubmit={save} className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Details (revision {clinic.revision})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="clinicName">Clinic name</Label>
                  <Input
                    id="clinicName"
                    required
                    minLength={2}
                    maxLength={160}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="clinicPhone">Contact phone</Label>
                  <Input
                    id="clinicPhone"
                    required
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="clinicDescription">Description</Label>
                  <Textarea
                    id="clinicDescription"
                    rows={4}
                    maxLength={2000}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                  />
                </div>
                {success ? (
                  <p className="flex items-center gap-2 text-sm text-emerald-700">
                    <CheckCircle2 className="size-4" aria-hidden="true" />
                    Clinic profile saved.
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
    </ClinicShell>
  );
}
