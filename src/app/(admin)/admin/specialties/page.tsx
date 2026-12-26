"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AlertCircle } from "lucide-react";
import { AdminShell } from "@/components/layouts/AdminShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, apiRequest } from "@/lib/api/client";

type Specialty = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  active: boolean;
};

export default function AdminSpecialtiesPage() {
  const [items, setItems] = useState<Specialty[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const result = await apiRequest<{ data: Specialty[] }>("/specialties?pageSize=100");
      setItems(result.data);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not load specialties.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiRequest("/admin/specialties", {
        method: "POST",
        body: { name: name.trim(), description: description.trim() || null }
      });
      setName("");
      setDescription("");
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not create specialty.");
    } finally {
      setBusy(false);
    }
  }

  async function deactivate(specialtyId: string) {
    setBusy(true);
    setError(null);
    try {
      await apiRequest(`/admin/specialties/${specialtyId}/deactivate`, {
        method: "POST",
        body: {}
      });
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not deactivate specialty.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminShell>
      <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">Specialties</h1>
        {error !== null ? (
          <p role="alert" className="flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="size-4" aria-hidden="true" />
            {error}
          </p>
        ) : null}

        <Card>
          <CardHeader><CardTitle className="text-base">Add a specialty</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={create} className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="specialtyName">Name</Label>
                <Input id="specialtyName" required minLength={2} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="specialtyDescription">Description</Label>
                <Input id="specialtyDescription" maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
              <Button type="submit" disabled={busy}>Create specialty</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Active specialties</CardTitle></CardHeader>
          <CardContent>
            <ul className="divide-y text-sm">
              {items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                  <span><strong>{item.name}</strong> · {item.slug}</span>
                  <Button type="button" variant="ghost" size="sm" disabled={busy || !item.active} onClick={() => void deactivate(item.id)}>
                    Deactivate
                  </Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
