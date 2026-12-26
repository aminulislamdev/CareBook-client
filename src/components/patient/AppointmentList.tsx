"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { AppointmentCard } from "@/components/patient/AppointmentCard";
import { Pagination } from "@/components/doctor/Pagination";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ApiError, apiRequest } from "@/lib/api/client";
import type { AppointmentSummary, PageMeta } from "@/types/api";

const TAB_STATUS: Record<string, string> = {
  upcoming: "pending_approval,confirmed",
  past: "completed,no_show",
  cancelled: "cancelled_patient,cancelled_provider,declined,expired,rescheduled"
};

export function AppointmentList() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") ?? "upcoming";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
  const activeTab = tab in TAB_STATUS ? tab : "upcoming";

  const [items, setItems] = useState<AppointmentSummary[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const query = new URLSearchParams({
        status: TAB_STATUS[activeTab] ?? TAB_STATUS.upcoming,
        sort: activeTab === "upcoming" ? "startAt" : "-startAt",
        page: String(page),
        pageSize: "10"
      });
      const result = await apiRequest<{ data: AppointmentSummary[]; meta: PageMeta }>(
        `/appointments?${query.toString()}`
      );
      setItems(result.data);
      setMeta(result.meta);
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? (caught.problem.detail ?? caught.problem.title)
          : "Could not load appointments. Please try again."
      );
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [activeTab, page]);

  useEffect(() => {
    void load();
  }, [load]);

  function changeTab(nextTab: string) {
    router.push(`/patient/appointments?tab=${encodeURIComponent(nextTab)}`);
  }

  function changePage(nextPage: number) {
    router.push(`/patient/appointments?tab=${encodeURIComponent(activeTab)}&page=${nextPage}`);
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">My appointments</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Review your upcoming visits and past booking history.
      </p>

      <Tabs value={activeTab} onValueChange={changeTab} className="mt-6">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="past">Past</TabsTrigger>
          <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
        </TabsList>
      </Tabs>

      {loading ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2" aria-busy="true">
          <Skeleton className="h-40 rounded-xl" />
          <Skeleton className="h-40 rounded-xl" />
        </div>
      ) : error !== null ? (
        <div
          role="alert"
          className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-destructive/40 bg-card p-4"
        >
          <p className="flex items-center gap-2 text-sm">
            <AlertCircle className="size-4 text-destructive" aria-hidden="true" />
            {error}
          </p>
          <Button type="button" variant="outline" size="sm" onClick={() => void load()}>
            Retry
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="mt-6 rounded-xl border bg-card p-10 text-center">
          <h2 className="text-base font-semibold">
            {activeTab === "upcoming"
              ? "No appointments yet"
              : activeTab === "past"
                ? "Nothing here yet"
                : "No cancelled appointments"}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {activeTab === "upcoming"
              ? "Book a verified doctor and your appointments will appear here."
              : "Appointments in this category will appear here."}
          </p>
          <Button asChild className="mt-5">
            <a href="/doctors">Find a doctor</a>
          </Button>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {items.map((item) => (
              <AppointmentCard
                key={item.id}
                appointment={item}
                href={`/patient/appointments/${item.id}`}
              />
            ))}
          </div>
          {meta !== null && meta.totalPages > 1 ? (
            <Pagination page={page} totalPages={meta.totalPages} onPageChange={changePage} />
          ) : null}
        </>
      )}
    </div>
  );
}
