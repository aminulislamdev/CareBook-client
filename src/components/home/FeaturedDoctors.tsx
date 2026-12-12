import Link from "next/link";
import { BadgeCheck, Building2, Clock, MapPin } from "lucide-react";
import { SectionHeading } from "@/components/home/SectionHeading";
import { Button } from "@/components/ui/button";
import { FEATURED_DOCTORS } from "@/constants/home";

export function FeaturedDoctors() {
  return (
    <section className="border-b py-14">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Featured verified doctors"
          subtitle="Sample verified specialists accepting appointments this week."
          action={{ label: "Browse all doctors", href: "/doctors" }}
        />

        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {FEATURED_DOCTORS.map((doctor) => (
            <article
              key={doctor.name}
              className="flex flex-col rounded-xl border bg-card p-5 transition hover:shadow-sm"
            >
              <div className="flex items-start gap-3">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-50)] text-sm font-semibold text-[var(--color-brand-700)]">
                  {doctor.initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{doctor.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {doctor.specialty} · {doctor.credentials}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-brand-700)]">
                    <BadgeCheck className="size-3.5" aria-hidden="true" />
                    BMDC Verified
                  </span>
                </div>
              </div>

              <ul className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Building2 className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>{doctor.clinic}</span>
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>{doctor.area}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>{doctor.bookingMode}</span>
                </li>
              </ul>

              <div className="mt-4 flex items-center justify-between gap-3 border-t pt-4">
                <span className="text-xs text-muted-foreground">Pay at clinic</span>
                <Button asChild size="sm">
                  <Link href="/doctors">Book Appointment</Link>
                </Button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
