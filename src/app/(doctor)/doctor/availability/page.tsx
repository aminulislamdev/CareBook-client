"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AlertCircle, Plus, Trash2 } from "lucide-react";
import { ProviderShell } from "@/components/layouts/ProviderShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { ApiError, apiRequest } from "@/lib/api/client";
import type { AvailabilityRule, BlockedDate } from "@/types/api";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function DoctorAvailabilityPage() {
  const [rules, setRules] = useState<AvailabilityRule[]>([]);
  const [blocks, setBlocks] = useState<BlockedDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [locationKey, setLocationKey] = useState("");
  const [weekday, setWeekday] = useState("1");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("13:00");
  const [slotDuration, setSlotDuration] = useState("20");
  const [blockStart, setBlockStart] = useState("");
  const [blockEnd, setBlockEnd] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [rulesResult, blocksResult] = await Promise.all([
        apiRequest<{ data: AvailabilityRule[] }>("/doctors/me/availability"),
        apiRequest<{ data: BlockedDate[] }>("/doctors/me/blocked-dates")
      ]);
      setRules(rulesResult.data);
      setBlocks(blocksResult.data);
      if (rulesResult.data.length > 0 && locationKey === "") {
        setLocationKey(rulesResult.data[0]?.locationKey ?? "");
      }
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? (caught.problem.detail ?? caught.problem.title)
          : "Could not load your availability."
      );
    } finally {
      setLoading(false);
    }
  }, [locationKey]);

  useEffect(() => {
    void load();
  }, [load]);

  async function addRule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiRequest("/doctors/me/availability", {
        method: "POST",
        body: {
          locationKey,
          weekday: Number(weekday),
          startTime,
          endTime,
          slotDurationMinutes: Number(slotDuration),
          bufferMinutes: 0,
          bookingMode: "inherit"
        }
      });
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not save rule.");
    } finally {
      setBusy(false);
    }
  }

  async function removeRule(ruleId: string) {
    setBusy(true);
    setError(null);
    try {
      await apiRequest(`/doctors/me/availability/${ruleId}`, { method: "DELETE" });
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not remove rule.");
    } finally {
      setBusy(false);
    }
  }

  async function addBlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiRequest("/doctors/me/blocked-dates", {
        method: "POST",
        body: {
          locationKey,
          startAt: new Date(blockStart).toISOString(),
          endAt: new Date(blockEnd).toISOString(),
          category: "leave"
        }
      });
      setBlockStart("");
      setBlockEnd("");
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not block period.");
    } finally {
      setBusy(false);
    }
  }

  async function removeBlock(blockId: string) {
    setBusy(true);
    setError(null);
    try {
      await apiRequest(`/doctors/me/blocked-dates/${blockId}`, { method: "DELETE" });
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not remove block.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ProviderShell>
      <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Availability</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Define your weekly hours and blocked periods.
          </p>
        </div>

        {error !== null ? (
          <p role="alert" className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-card p-4 text-sm text-destructive">
            <AlertCircle className="size-4" aria-hidden="true" />
            {error}
          </p>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Add a weekly rule</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={addRule} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="locationKey">Location key</Label>
                <Input
                  id="locationKey"
                  required
                  placeholder={`independent:${"your user id"}`}
                  value={locationKey}
                  onChange={(event) => setLocationKey(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weekday">Weekday</Label>
                <Select value={weekday} onValueChange={setWeekday}>
                  <SelectTrigger id="weekday">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {WEEKDAYS.map((name, index) => (
                      <SelectItem key={name} value={String(index)}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="slotDuration">Slot minutes</Label>
                <Input
                  id="slotDuration"
                  type="number"
                  min={5}
                  max={120}
                  required
                  value={slotDuration}
                  onChange={(event) => setSlotDuration(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="startTime">Start (Asia/Dhaka)</Label>
                <Input
                  id="startTime"
                  type="time"
                  required
                  value={startTime}
                  onChange={(event) => setStartTime(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endTime">End (Asia/Dhaka)</Label>
                <Input
                  id="endTime"
                  type="time"
                  required
                  value={endTime}
                  onChange={(event) => setEndTime(event.target.value)}
                />
              </div>
              <div className="flex items-end">
                <Button type="submit" disabled={busy || locationKey.length === 0}>
                  <Plus className="size-4" aria-hidden="true" />
                  Add rule
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Weekly rules ({rules.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-muted-foreground">Loading…</p>
            ) : rules.length === 0 ? (
              <p className="text-sm text-muted-foreground">No availability rules yet.</p>
            ) : (
              <ul className="divide-y text-sm">
                {rules.map((rule) => (
                  <li key={rule.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <span>
                      <strong>{WEEKDAYS[rule.weekday] ?? rule.weekday}</strong> · {rule.startTime}–{rule.endTime} ·{" "}
                      {rule.slotDurationMinutes} min · {rule.active ? "Active" : "Inactive"}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      onClick={() => void removeRule(rule.id)}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                      Remove
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Block a period</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={addBlock} className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="blockStart">Start</Label>
                <Input
                  id="blockStart"
                  type="datetime-local"
                  required
                  value={blockStart}
                  onChange={(event) => setBlockStart(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="blockEnd">End</Label>
                <Input
                  id="blockEnd"
                  type="datetime-local"
                  required
                  value={blockEnd}
                  onChange={(event) => setBlockEnd(event.target.value)}
                />
              </div>
              <div className="flex items-end">
                <Button type="submit" disabled={busy || locationKey.length === 0}>
                  Block period
                </Button>
              </div>
            </form>

            {blocks.length > 0 ? (
              <ul className="mt-6 divide-y text-sm">
                {blocks.map((block) => (
                  <li key={block.id} className="flex items-center justify-between gap-3 py-3">
                    <span className="tabular-nums">
                      {block.startAt} – {block.endAt} ({block.category})
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      onClick={() => void removeBlock(block.id)}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ul>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </ProviderShell>
  );
}
