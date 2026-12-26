import Link from "next/link";
import { BadgeCheck, Building2, Clock } from "lucide-react";
import { SectionHeading } from "@/components/home/SectionHeading";
import { Button } from "@/components/ui/button";
import type { DoctorSummary } from "@/types/api";

function initials(name: string): string {
  return name
    .replace(/^Dr\.?\s*/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function FeaturedDoctors({ items }: { items: DoctorSummary[] }) {
  return (
    <section className="border-b py-14">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Verified doctors"
          subtitle="Browse verified specialists currently accepting appointments."
          action={{ label: "Browse all doctors", href: "/doctors" }}
        />

        {items.length === 0 ? (
          <p className="mt-6 text-sm text-muted-foreground">No verified doctors are listed yet.</p>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {items.map((doctor) => {
              const specialtyLabel = doctor.specialties
                .map((specialty) => (typeof specialty === "string" ? specialty : specialty.name))
                .join(", ");
              const clinicLabel = doctor.clinics.map((clinic) => clinic.name).join(", ");

              return (
                <article
                  key={doctor.id}
                  className="flex flex-col rounded-xl border bg-card p-5 transition hover:shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-50)] text-sm font-semibold text-[var(--color-brand-700)]">
                      {initials(doctor.displayName)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{doctor.displayName}</p>
                      <p className="text-xs text-muted-foreground">{specialtyLabel || "General practice"}</p>
                      <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-brand-700)]">
                        <BadgeCheck className="size-3.5" aria-hidden="true" />
                        Verified
                      </span>
                    </div>
                  </div>

                  <ul className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                    {clinicLabel.length > 0 ? (
                      <li className="flex items-center gap-2">
                        <Building2 className="size-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{clinicLabel}</span>
                      </li>
                    ) : null}
                    <li className="flex items-center gap-2">
                      <Clock className="size-3.5 shrink-0" aria-hidden="true" />
                      <span>Pay at clinic</span>
                    </li>
                  </ul>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t pt-4">
                    <span className="text-xs text-muted-foreground">View availability</span>
                    <Button asChild size="sm">
                      <Link href={`/doctors/${doctor.id}`}>Book Appointment</Link>
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
