"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AlertCircle } from "lucide-react";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { ApiError, apiRequest } from "@/lib/api/client";
import type { AdminUser, PageMeta } from "@/types/api";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [identifier, setIdentifier] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("doctor");
  const [provisioning, setProvisioning] = useState(false);

  const load = useCallback(async () => {
    try {
      const query = new URLSearchParams({ page: String(page), pageSize: "20" });
      if (q.trim().length > 0) query.set("q", q.trim());
      const result = await apiRequest<{ data: AdminUser[]; meta: PageMeta }>(
        `/admin/users?${query.toString()}`
      );
      setUsers(result.data);
      setMeta(result.meta);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not load users.");
    }
  }, [page, q]);

  useEffect(() => {
    void load();
  }, [load]);

  async function provision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProvisioning(true);
    setError(null);
    setNotice(null);
    try {
      await apiRequest("/admin/users", {
        method: "POST",
        body: { identifier: identifier.trim(), name: name.trim(), phone: phone.trim(), role }
      });
      setIdentifier("");
      setName("");
      setPhone("");
      setNotice("Account provisioned. The user can sign in with the credentials shared by the administrator.");
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not provision user.");
    } finally {
      setProvisioning(false);
    }
  }

  async function changeStatus(userId: string, status: string) {
    const reason = window.prompt(`Reason for setting status to "${status}":`);
    if (reason === null || reason.trim().length === 0) return;
    setError(null);
    try {
      await apiRequest(`/admin/users/${userId}/status`, {
        method: "PATCH",
        body: { status, reason: reason.trim() }
      });
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not update status.");
    }
  }

  return (
    <AdminShell>
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">User management</h1>
          <p className="mt-1 text-sm text-muted-foreground">Find accounts and manage account status.</p>
        </div>

        {error !== null ? (
          <p role="alert" className="flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="size-4" aria-hidden="true" />
            {error}
          </p>
        ) : null}
        {notice !== null ? (
          <p className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-800">
            {notice}
          </p>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Provision doctor, clinic or admin account</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={provision} className="grid gap-3 sm:grid-cols-5">
              <div className="space-y-2">
                <Label htmlFor="identifier">Email identifier</Label>
                <Input id="identifier" type="email" required value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="provisionPhone">Mobile number</Label>
                <Input
                  id="provisionPhone"
                  required
                  pattern="^(\+880|0)1[3-9][0-9]{8}$"
                  placeholder="+8801XXXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="provisionRole">Role</Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger id="provisionRole"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="doctor">Doctor</SelectItem>
                    <SelectItem value="clinic">Clinic</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button type="submit" disabled={provisioning}>
                  {provisioning ? "Creating…" : "Provision"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0">
            <CardTitle className="text-base">Users ({meta?.total ?? 0})</CardTitle>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setPage(1);
                void load();
              }}
              className="flex gap-2"
            >
              <Input placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} />
              <Button type="submit" variant="outline">Search</Button>
            </form>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.displayName ?? user.id}</TableCell>
                      <TableCell>{user.email ?? "—"}</TableCell>
                      <TableCell>{user.role}</TableCell>
                      <TableCell>{user.status}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={user.status === "active"}
                            onClick={() => void changeStatus(user.id, "active")}
                          >
                            Reactivate
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            disabled={user.status === "suspended"}
                            onClick={() => void changeStatus(user.id, "suspended")}
                          >
                            Suspend
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {meta !== null && meta.totalPages > 1 ? (
              <div className="mt-4 flex items-center gap-2 text-sm">
                <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                  Previous
                </Button>
                <span>Page {page} of {meta.totalPages}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
