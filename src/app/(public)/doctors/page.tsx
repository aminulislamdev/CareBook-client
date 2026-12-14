import type { Metadata } from "next";
import { Suspense } from "react";
import { DoctorSearch } from "@/components/doctors/DoctorSearch";
import { PublicShell } from "@/components/layouts/PublicShell";

export const metadata: Metadata = {
  title: "Find doctors — ForCareBook",
  description: "Search verified doctors in Bangladesh by specialty, clinic, and booking mode."
};

export default function DoctorsPage() {
  return (
    <PublicShell>
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="h-8 w-40 animate-pulse rounded bg-muted" />
            <div className="mt-4 h-11 w-full animate-pulse rounded-lg bg-muted" />
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="h-48 animate-pulse rounded-xl bg-muted" />
              <div className="h-48 animate-pulse rounded-xl bg-muted" />
            </div>
          </div>
        }
      >
        <DoctorSearch />
      </Suspense>
    </PublicShell>
  );
}
