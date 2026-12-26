"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import { AdminShell } from "@/components/layouts/AdminShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ApiError, apiRequest } from "@/lib/api/client";
import type { Complaint, PageMeta } from "@/types/api";

export default function AdminComplaintsPage() {
  const [items, setItems] = useState<Complaint[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const result = await apiRequest<{ data: Complaint[]; meta: PageMeta }>(
        "/admin/complaints?pageSize=50"
      );
      setItems(result.data);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not load complaints.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function resolve(complaint: Complaint, status: "resolved" | "dismissed") {
    const resolution = window.prompt("Resolution summary:");
    if (resolution === null || resolution.trim().length === 0) return;
    const reason = window.prompt("Reason (for audit):");
    if (reason === null || reason.trim().length === 0) return;

    setError(null);
    try {
      await apiRequest(`/admin/complaints/${complaint.id}`, {
        method: "PATCH",
        body: { status, resolution: resolution.trim(), reason: reason.trim() }
      });
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not update complaint.");
    }
  }

  return (
    <AdminShell>
      <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">Complaints</h1>
        {error !== null ? (
          <p role="alert" className="flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="size-4" aria-hidden="true" />
            {error}
          </p>
        ) : null}
        <Card>
          <CardHeader><CardTitle className="text-base">Reports ({items.length})</CardTitle></CardHeader>
          <CardContent>
            {items.length === 0 ? (
              <p className="text-sm text-muted-foreground">No complaints recorded.</p>
            ) : (
              <ul className="divide-y text-sm">
                {items.map((item) => (
                  <li key={item.id} className="flex flex-wrap items-start justify-between gap-3 py-4">
                    <div>
                      <p className="font-medium">{item.subject} <span className="text-xs text-muted-foreground">({item.reference})</span></p>
                      <p className="mt-1 text-muted-foreground">{item.details}</p>
                      <p className="mt-1 text-xs text-muted-foreground">Status: {item.status}</p>
                      {item.resolution !== null ? (
                        <p className="mt-1 text-xs text-muted-foreground">Resolution: {item.resolution}</p>
                      ) : null}
                    </div>
                    {item.status !== "resolved" && item.status !== "dismissed" ? (
                      <div className="flex gap-2">
                        <Button type="button" size="sm" onClick={() => void resolve(item, "resolved")}>
                          Resolve
                        </Button>
                        <Button type="button" size="sm" variant="outline" onClick={() => void resolve(item, "dismissed")}>
                          Dismiss
                        </Button>
                      </div>
                    ) : null}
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
