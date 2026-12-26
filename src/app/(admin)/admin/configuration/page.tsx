"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import { AdminShell } from "@/components/layouts/AdminShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ApiError, apiRequest } from "@/lib/api/client";
import type { PlatformConfigEntry } from "@/types/api";

const KEY_HINTS: Record<string, string> = {
  approvalExpiryMinutes: "Integer 5–10080",
  cancellationWindowHours: "Integer 0–168",
  defaultSlotDurationMinutes: "Integer 5–120",
  bookingHorizonDays: "Integer 1–90",
  notificationsEnabled: "true or false"
};

export default function AdminConfigurationPage() {
  const [entries, setEntries] = useState<PlatformConfigEntry[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const result = await apiRequest<{ data: PlatformConfigEntry[] }>("/admin/config");
      setEntries(result.data);
      const draft: Record<string, string> = {};
      for (const entry of result.data) draft[entry.key] = String(entry.value);
      setValues(draft);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not load configuration.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function save(entry: PlatformConfigEntry) {
    const raw = values[entry.key] ?? "";
    const value = raw === "true" ? true : raw === "false" ? false : Number(raw);
    if (typeof value === "number" && !Number.isInteger(value)) {
      setError("Enter an integer value.");
      return;
    }
    const reason = window.prompt("Reason for configuration change:");
    if (reason === null || reason.trim().length === 0) return;

    setError(null);
    setNotice(null);
    try {
      await apiRequest("/admin/config", {
        method: "PATCH",
        body: { key: entry.key, value, reason: reason.trim(), revision: entry.revision }
      });
      setNotice(`${entry.key} updated.`);
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not save configuration.");
    }
  }

  return (
    <AdminShell>
      <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Platform configuration</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Allow-listed operating values. Every change is audited.
          </p>
        </div>

        {error !== null ? (
          <p role="alert" className="flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="size-4" aria-hidden="true" />
            {error}
          </p>
        ) : null}
        {notice !== null ? <p className="text-sm text-emerald-700">{notice}</p> : null}

        <Card>
          <CardHeader><CardTitle className="text-base">Settings</CardTitle></CardHeader>
          <CardContent>
            {entries.length === 0 ? (
              <p className="text-sm text-muted-foreground">No configuration values have been set yet.</p>
            ) : (
              <ul className="divide-y">
                {entries.map((entry) => (
                  <li key={entry.key} className="flex flex-wrap items-end justify-between gap-3 py-4">
                    <div>
                      <p className="font-medium">{entry.key}</p>
                      <p className="text-xs text-muted-foreground">
                        {KEY_HINTS[entry.key] ?? "Allow-listed setting"} · revision {entry.revision}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Input
                        aria-label={entry.key}
                        className="w-32"
                        value={values[entry.key] ?? ""}
                        onChange={(e) => setValues((current) => ({ ...current, [entry.key]: e.target.value }))}
                      />
                      <Button type="button" size="sm" onClick={() => void save(entry)}>
                        Save
                      </Button>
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
