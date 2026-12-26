import Link from "next/link";
import { BadgeCheck, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ClinicSummary } from "@/types/api";

export function PartnerClinics({ items }: { items: ClinicSummary[] }) {
  return (
    <section id="partner-clinics" className="border-b py-14">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
        <div className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-[var(--color-brand-100)] via-background to-[var(--color-brand-50)] p-6">
          <div className="relative flex h-52 flex-col items-center justify-center gap-2 rounded-xl border bg-card p-4">
            <Building2 className="size-10 text-[var(--color-brand-600)]/70" aria-hidden="true" />
            <p className="text-sm font-medium">{items.length} verified clinic{items.length === 1 ? "" : "s"}</p>
            <p className="text-xs text-muted-foreground text-center">
              {items.slice(0, 3).map((clinic) => clinic.name).join(" · ") || "Clinics appear here once verified"}
            </p>
          </div>
        </div>

        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-brand-200)] bg-[var(--color-brand-50)] px-3 py-1 text-xs font-medium text-[var(--color-brand-700)]">
            <BadgeCheck className="size-3.5" aria-hidden="true" />
            Verified Partner Clinics
          </span>

          <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
            Partner clinics verified before listing
          </h2>

          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Doctor credentials and clinic details are reviewed before profiles appear in public search results.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/clinics">Explore Partner Clinics</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/register">Create an account</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
