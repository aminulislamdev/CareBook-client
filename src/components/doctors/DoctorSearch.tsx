"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Clock, Search, SearchX, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from "@/components/ui/sheet";
import { apiRequest } from "@/lib/api/client";
import type {
  ClinicSummary,
  DoctorSummary,
  PageMeta,
  SessionUser,
  SpecialtySummary
} from "@/types/api";
import { DoctorCard } from "./DoctorCard";
import {
  DoctorFilters,
  type ClinicOption,
  type DoctorFilterKey,
  type DoctorFilterValues,
  type SpecialtyOption
} from "./DoctorFilters";
import { Pagination } from "./Pagination";

const PAGE_SIZE = 6;
const DEFAULT_SORT = "displayName";

function DoctorCardSkeleton() {
  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-start gap-3">
        <div className="size-14 animate-pulse rounded-full bg-muted" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
          <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
          <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <div className="h-3 w-full animate-pulse rounded bg-muted" />
        <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
      </div>
      <div className="mt-4 flex justify-end border-t pt-4">
        <div className="h-8 w-28 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="rounded-xl border bg-card p-10 text-center">
      <AlertCircle className="mx-auto size-10 text-destructive" aria-hidden="true" />
      <h3 className="mt-3 font-semibold">We couldn&apos;t load doctors</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Please check your connection and try again.
      </p>
      <Button type="button" className="mt-4" onClick={onRetry}>
        Retry
      </Button>
    </div>
  );
}

function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="rounded-xl border bg-card p-10 text-center">
      <SearchX className="mx-auto size-10 text-muted-foreground" aria-hidden="true" />
      <h3 className="mt-3 font-semibold">No doctors matched</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Try a different specialty, clinic, or name.
      </p>
      <Button type="button" className="mt-4" onClick={onClear}>
        Clear filters
      </Button>
    </div>
  );
}

export function DoctorSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const q = searchParams.get("q") ?? "";
  const specialty = searchParams.get("specialty") ?? "";
  const clinic = searchParams.get("clinic") ?? "";
  const rawSort = searchParams.get("sort");
  const sort = rawSort === "-displayName" ? "-displayName" : DEFAULT_SORT;
  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);

  const [searchValue, setSearchValue] = useState(q);
  const [doctors, setDoctors] = useState<DoctorSummary[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [specialties, setSpecialties] = useState<SpecialtyOption[]>([]);
  const [clinics, setClinics] = useState<ClinicOption[]>([]);
  const [role, setRole] = useState<SessionUser["role"] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    setSearchValue(q);
  }, [q]);

  useEffect(() => {
    if (searchValue === q) {
      return;
    }

    const timer = setTimeout(() => {
      updateUrl({ q: searchValue }, "replace");
    }, 300);

    return () => clearTimeout(timer);
  }, [searchValue, q]);

  // Session-aware CTA. A 401 means the visitor is a guest.
  useEffect(() => {
    let cancelled = false;

    apiRequest<{ data: SessionUser }>("/auth/me")
      .then((response) => {
        if (!cancelled) setRole(response.data.role);
      })
      .catch(() => {
        if (!cancelled) setRole(null);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Real filter options.
  useEffect(() => {
    let cancelled = false;

    Promise.all([
      apiRequest<{ data: SpecialtySummary[] }>("/specialties?pageSize=100"),
      apiRequest<{ data: ClinicSummary[] }>("/clinics?pageSize=100")
    ])
      .then(([specialtyResponse, clinicResponse]) => {
        if (cancelled) return;
        setSpecialties(
          specialtyResponse.data.map((item) => ({ id: item.id, name: item.name }))
        );
        setClinics(clinicResponse.data.map((item) => ({ id: item.id, name: item.name })));
      })
      .catch(() => {
        // Results still work without filter options.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Real doctor search.
  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setHasError(false);

    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(PAGE_SIZE),
      sort
    });
    if (q !== "") params.set("q", q);
    if (specialty !== "") params.set("specialtyId", specialty);
    if (clinic !== "") params.set("clinicId", clinic);

    apiRequest<{ data: DoctorSummary[]; meta: PageMeta }>(`/doctors?${params.toString()}`)
      .then((response) => {
        if (cancelled) return;
        setDoctors(response.data);
        setMeta(response.meta);
        setIsLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setHasError(true);
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [q, specialty, clinic, page, sort, retryKey]);

  function updateUrl(
    changes: Record<string, string>,
    navigation: "push" | "replace" = "push",
    keepPage = false
  ) {
    const params = new URLSearchParams(window.location.search);

    for (const [key, value] of Object.entries(changes)) {
      if (value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }

    if (!keepPage) {
      params.delete("page");
    }

    const query = params.toString();
    const url = query ? `${pathname}?${query}` : pathname;

    if (navigation === "replace") {
      router.replace(url);
    } else {
      router.push(url);
    }
  }

  function handleFilterChange(key: DoctorFilterKey, value: string) {
    updateUrl({ [key]: value });
  }

  function clearAll() {
    router.push(pathname);
  }

  const filterValues: DoctorFilterValues = { specialty, clinic };
  const showClear = q !== "" || specialty !== "" || clinic !== "" || sort !== DEFAULT_SORT;
  const totalPages = Math.max(1, meta?.totalPages ?? 1);
  const total = meta?.total ?? doctors.length;
  const safePage = Math.min(page, totalPages);

  const sharedFilterProps = {
    specialties,
    clinics,
    values: filterValues,
    onChange: handleFilterChange,
    onClear: clearAll,
    showClear
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold tracking-tight">Find doctors</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Search verified specialists by name, specialty, or clinic.
      </p>

      <form
        role="search"
        className="mt-5"
        onSubmit={(event) => {
          event.preventDefault();
          updateUrl({ q: searchValue });
        }}
      >
        <Label htmlFor="doctor-search" className="sr-only">
          Search doctors
        </Label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="doctor-search"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder="Search by doctor, specialty, or clinic"
            className="h-11 pl-9 pr-10"
          />
          {searchValue !== "" ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setSearchValue("");
                updateUrl({ q: "" }, "replace");
              }}
              className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-600)] focus-visible:ring-offset-2"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </form>

      <div className="mt-6 lg:grid lg:grid-cols-[280px_1fr] lg:gap-8">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-xl border bg-card p-5">
            <h2 className="text-sm font-semibold">Filters</h2>
            <div className="mt-4">
              <DoctorFilters idPrefix="sidebar" {...sharedFilterProps} />
            </div>
          </div>
        </aside>

        <section aria-labelledby="results-heading" className="min-w-0">
          <h2 id="results-heading" className="sr-only">
            Doctor results
          </h2>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="text-sm text-muted-foreground">
              {isLoading
                ? "Loading doctors…"
                : hasError
                  ? "Doctors could not be loaded"
                  : `${total} ${total === 1 ? "doctor" : "doctors"}`}
            </p>

            <div className="flex items-center gap-2">
              <Label htmlFor="doctor-sort" className="sr-only">
                Sort by
              </Label>
              <select
                id="doctor-sort"
                value={sort}
                onChange={(event) =>
                  updateUrl({
                    sort: event.target.value === DEFAULT_SORT ? "" : event.target.value
                  })
                }
                className="h-9 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="displayName">Name A-Z</option>
                <option value="-displayName">Name Z-A</option>
              </select>

              <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetTrigger asChild>
                  <Button type="button" variant="outline" className="lg:hidden">
                    <SlidersHorizontal className="size-4" aria-hidden="true" />
                    Filters
                  </Button>
                </SheetTrigger>
                <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                    <SheetDescription>Refine doctor results.</SheetDescription>
                  </SheetHeader>
                  <div className="px-4">
                    <DoctorFilters idPrefix="sheet" {...sharedFilterProps} />
                  </div>
                  <div className="px-4 pb-4">
                    <SheetClose asChild>
                      <Button type="button" className="w-full">
                        Show results
                      </Button>
                    </SheetClose>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>

          <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="size-3.5" aria-hidden="true" />
            Times shown in Asia/Dhaka (GMT+6)
          </p>

          <div className="mt-4">
            {isLoading ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {Array.from({ length: PAGE_SIZE }, (_, index) => (
                  <DoctorCardSkeleton key={index} />
                ))}
              </div>
            ) : hasError ? (
              <ErrorState onRetry={() => setRetryKey((current) => current + 1)} />
            ) : doctors.length === 0 ? (
              <EmptyState onClear={clearAll} />
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  {doctors.map((doctor) => (
                    <DoctorCard key={doctor.id} doctor={doctor} role={role} />
                  ))}
                </div>
                <Pagination
                  page={safePage}
                  totalPages={totalPages}
                  onPageChange={(nextPage) =>
                    updateUrl({ page: String(nextPage) }, "push", true)
                  }
                />
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
