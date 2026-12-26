"use client";

import { useCallback, useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { SharedShell } from "@/components/layouts/SharedShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ApiError, apiRequest } from "@/lib/api/client";
import { formatDhakaDate, formatDhakaTime, toDhakaDateKey } from "@/lib/datetime/dhaka";
import type { InAppNotification, PageMeta } from "@/types/api";

export default function NotificationsPage() {
  const [items, setItems] = useState<InAppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiRequest<{ data: InAppNotification[]; meta: PageMeta }>(
        "/notifications?pageSize=50"
      );
      setItems(result.data);
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? (caught.problem.detail ?? caught.problem.title)
          : "Could not load notifications."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function markAllRead() {
    try {
      await apiRequest("/notifications/read-all", { method: "POST" });
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Failed.");
    }
  }

  return (
    <SharedShell>
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Notifications</h1>
            <p className="mt-1 text-sm text-muted-foreground">Your in-app booking updates.</p>
          </div>
          {items.some((item) => item.readAt === null) ? (
            <Button variant="outline" size="sm" onClick={() => void markAllRead()}>
              Mark all as read
            </Button>
          ) : null}
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-muted-foreground">Loading…</p>
        ) : error !== null ? (
          <p role="alert" className="mt-6 text-sm text-destructive">
            {error}
          </p>
        ) : items.length === 0 ? (
          <Card className="mt-6">
            <CardContent className="p-10 text-center">
              <Bell className="mx-auto size-7 text-muted-foreground" aria-hidden="true" />
              <h2 className="mt-3 text-base font-semibold">No notifications yet</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Booking updates will appear here as they happen.
              </p>
            </CardContent>
          </Card>
        ) : (
          <ul className="mt-6 space-y-3">
            {items.map((item) => (
              <li key={item.id}>
                <Card className={item.readAt === null ? "border-[var(--color-brand-300)]" : ""}>
                  <CardContent className="flex items-start justify-between gap-3 p-4">
                    <div>
                      <p className="font-medium">{item.eventType.replace(/_/g, " ")}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Reference: {String(item.payload.appointmentId ?? "").slice(-8)}
                      </p>
                    </div>
                    <time className="shrink-0 text-xs text-muted-foreground tabular-nums">
                      {formatDhakaDate(toDhakaDateKey(item.createdAt))},{" "}
                      {formatDhakaTime(item.createdAt)}
                    </time>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>
    </SharedShell>
  );
}
