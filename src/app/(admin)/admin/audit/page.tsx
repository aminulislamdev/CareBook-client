"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/layouts/AdminShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { ApiError, apiRequest } from "@/lib/api/client";
import type { AuditLogEntry, PageMeta } from "@/types/api";

export default function AdminAuditPage() {
  const [items, setItems] = useState<AuditLogEntry[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const result = await apiRequest<{ data: AuditLogEntry[]; meta: PageMeta }>(
        `/admin/audit-logs?page=${page}&pageSize=30`
      );
      setItems(result.data);
      setMeta(result.meta);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not load audit trail.");
    }
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <AdminShell>
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">Audit trail</h1>
        {error !== null ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
        <Card>
          <CardHeader><CardTitle className="text-base">Entries ({meta?.total ?? 0})</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Actor</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead>Reason</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell className="tabular-nums text-xs">{entry.createdAt}</TableCell>
                      <TableCell className="font-medium">{entry.action}</TableCell>
                      <TableCell>{entry.actorRole}</TableCell>
                      <TableCell>{entry.targetType}: {entry.targetId}</TableCell>
                      <TableCell>{entry.reason ?? "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {meta !== null && meta.totalPages > 1 ? (
              <div className="mt-4 flex items-center gap-2 text-sm">
                <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="underline">
                  Previous
                </button>
                <span>Page {page} of {meta.totalPages}</span>
                <button
                  type="button"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage(page + 1)}
                  className="underline"
                >
                  Next
                </button>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
