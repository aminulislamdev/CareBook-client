import Link from "next/link";
import { BadgeCheck, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PartnerClinics() {
  return (
    <section id="partner-clinics" className="border-b py-14">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
        <div className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-[var(--color-brand-100)] via-background to-[var(--color-brand-50)] p-6">
          <div
            className="absolute -left-8 -top-8 size-32 rounded-full bg-[var(--color-brand-200)]/50 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative flex h-52 items-center justify-center rounded-xl border bg-card">
            <Building2 className="size-16 text-[var(--color-brand-600)]/70" aria-hidden="true" />
          </div>
        </div>

        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-brand-200)] bg-[var(--color-brand-50)] px-3 py-1 text-xs font-medium text-[var(--color-brand-700)]">
            <BadgeCheck className="size-3.5" aria-hidden="true" />
            Verified Partner Clinic
          </span>

          <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
            Partner clinics verified before listing
          </h2>

          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Every doctor submits their BMDC registration and every clinic completes facility
            verification before appearing in public search results.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/clinics">Explore Partner Clinics</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/register">Join as a Doctor or Clinic</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
