"use client";

import { useState, type FormEvent } from "react";
import { AdminShell } from "@/components/layouts/AdminShell";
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

type Report = {
  from: string;
  to: string;
  groupBy: string;
  rows: Array<Record<string, unknown>>;
};

export default function AdminReportsPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [groupBy, setGroupBy] = useState("status");
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    try {
      const query = new URLSearchParams({
        from: new Date(from).toISOString(),
        to: new Date(to).toISOString(),
        groupBy
      });
      const result = await apiRequest<{ data: Report }>(`/admin/reports?${query.toString()}`);
      setReport(result.data);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not generate report.");
    }
  }

  return (
    <AdminShell>
      <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">Operational reports</h1>
        <Card>
          <CardHeader><CardTitle className="text-base">Date range</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={run} className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="from">From</Label>
                <Input id="from" type="date" required value={from} onChange={(e) => setFrom(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="to">To</Label>
                <Input id="to" type="date" required value={to} onChange={(e) => setTo(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="groupBy">Group by</Label>
                <Select value={groupBy} onValueChange={setGroupBy}>
                  <SelectTrigger id="groupBy"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="status">Status</SelectItem>
                    <SelectItem value="clinic">Clinic</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="sm:col-span-3">Generate report</Button>
            </form>
          </CardContent>
        </Card>

        {error !== null ? (
          <p role="alert" className="text-sm text-destructive">{error}</p>
        ) : null}

        {report !== null ? (
          <Card>
            <CardHeader><CardTitle className="text-base">Results ({report.rows.length})</CardTitle></CardHeader>
            <CardContent>
              <ul className="divide-y text-sm">
                {report.rows.map((row, index) => (
                  <li key={index} className="flex justify-between py-2">
                    <span>{String(row.status ?? row.clinicName ?? "Unknown")}</span>
                    <strong className="tabular-nums">{String(row.count ?? 0)}</strong>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </AdminShell>
  );
}
