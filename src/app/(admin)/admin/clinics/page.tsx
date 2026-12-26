"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import { AdminShell } from "@/components/layouts/AdminShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { ApiError, apiRequest } from "@/lib/api/client";
import type { AdminClinic, PageMeta } from "@/types/api";

export default function AdminClinicsPage() {
  const [items, setItems] = useState<AdminClinic[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [q, setQ] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const query = new URLSearchParams({ pageSize: "50" });
      if (q.trim().length > 0) query.set("q", q.trim());
      const result = await apiRequest<{ data: AdminClinic[]; meta: PageMeta }>(
        `/admin/clinics?${query.toString()}`
      );
      setItems(result.data);
      setMeta(result.meta);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not load clinics.");
    }
  }, [q]);

  useEffect(() => {
    void load();
  }, [load]);

  async function update(clinic: AdminClinic, patch: Record<string, unknown>) {
    const reason = window.prompt(`Reason for clinic update:`);
    if (reason === null || reason.trim().length === 0) return;
    setError(null);
    try {
      await apiRequest(`/admin/clinics/${clinic.id}`, {
        method: "PATCH",
        body: { ...patch, reason: reason.trim(), revision: clinic.revision }
      });
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Update failed.");
    }
  }

  return (
    <AdminShell>
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">Clinic administration</h1>
        {error !== null ? (
          <p role="alert" className="flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="size-4" aria-hidden="true" />
            {error}
          </p>
        ) : null}

        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0">
            <CardTitle className="text-base">Clinics ({meta?.total ?? 0})</CardTitle>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void load();
              }}
              className="flex gap-2"
            >
              <Label htmlFor="clinicSearch" className="sr-only">Search clinics</Label>
              <Input id="clinicSearch" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name" />
              <Button type="submit" variant="outline">Search</Button>
            </form>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Verification</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((clinic) => (
                    <TableRow key={clinic.id}>
                      <TableCell className="font-medium">{clinic.name}</TableCell>
                      <TableCell>{clinic.status}</TableCell>
                      <TableCell>{clinic.verificationStatus}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            size="sm"
                            disabled={clinic.verificationStatus === "verified"}
                            onClick={() => void update(clinic, { verificationStatus: "verified" })}
                          >
                            Verify
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={clinic.status === "inactive"}
                            onClick={() => void update(clinic, { status: "inactive" })}
                          >
                            Deactivate
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
