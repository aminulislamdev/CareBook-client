"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AlertCircle } from "lucide-react";
import { ClinicShell } from "@/components/layouts/ClinicShell";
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
import type { ClinicMember } from "@/types/api";

export default function ClinicMembersPage() {
  const [members, setMembers] = useState<ClinicMember[]>([]);
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState("staff");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const result = await apiRequest<{ data: ClinicMember[] }>("/clinics/me/members");
      setMembers(result.data);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not load members.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiRequest("/clinics/me/members", {
        method: "POST",
        body: { userId: userId.trim(), role }
      });
      setUserId("");
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not invite member.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    setBusy(true);
    setError(null);
    try {
      await apiRequest(`/clinics/me/members/${id}`, { method: "DELETE" });
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not remove member.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ClinicShell>
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">Clinic members</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage access to your clinic workspace.</p>

        {error !== null ? (
          <p role="alert" className="mt-4 flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="size-4" aria-hidden="true" />
            {error}
          </p>
        ) : null}

        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">Add an existing clinic account</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={invite} className="flex flex-wrap items-end gap-3">
              <div className="min-w-64 flex-1 space-y-2">
                <Label htmlFor="memberUserId">User ID</Label>
                <Input
                  id="memberUserId"
                  required
                  value={userId}
                  onChange={(event) => setUserId(event.target.value)}
                />
              </div>
              <div className="w-40 space-y-2">
                <Label htmlFor="memberRole">Role</Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger id="memberRole">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="owner">Owner</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="staff">Staff</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" disabled={busy}>
                Add member
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">Members ({members.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {members.length === 0 ? (
              <p className="text-sm text-muted-foreground">No members found.</p>
            ) : (
              <ul className="divide-y text-sm">
                {members.map((member) => (
                  <li key={member.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <span>
                      <strong>{member.displayName ?? member.userId}</strong> · {member.role} ·{" "}
                      {member.status}
                    </span>
                    {member.status !== "revoked" ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={busy}
                        onClick={() => void remove(member.id)}
                      >
                        Remove
                      </Button>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </ClinicShell>
  );
}
