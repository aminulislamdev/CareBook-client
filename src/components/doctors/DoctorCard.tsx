"use client";

import Link from "next/link";
import { BadgeCheck, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DoctorSummary, SessionUser } from "@/types/api";

type DoctorCardProps = {
  doctor: DoctorSummary;
  role: SessionUser["role"] | null;
};

function getInitials(name: string): string {
  return name
    .replace(/^Dr\.?\s*/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function getSpecialtyNames(doctor: DoctorSummary): string[] {
  return doctor.specialties.map((specialty) =>
    typeof specialty === "string" ? specialty : specialty.name
  );
}

function getCta(role: SessionUser["role"] | null, doctorId: string) {
  if (role === "patient") {
    return { label: "Book appointment", href: `/doctors/${doctorId}` };
  }

  if (role === "doctor" || role === "clinic" || role === "admin") {
    return { label: "View profile", href: `/doctors/${doctorId}` };
  }

  return { label: "Sign in to book", href: "/sign-in?returnTo=/doctors" };
}

export function DoctorCard({ doctor, role }: DoctorCardProps) {
  const primaryClinic = doctor.clinics[0];
  const locationLabel = primaryClinic
    ? `${primaryClinic.name}${primaryClinic.city ? `, ${primaryClinic.city}` : ""}`
    : "Independent practice";
  const allLocations =
    doctor.clinics
      .map((clinic) => `${clinic.name}${clinic.city ? `, ${clinic.city}` : ""}`)
      .join(" · ") || "Independent practice";

  const cta = getCta(role, doctor.id);

  return (
    <article className="flex flex-col rounded-xl border bg-card p-5 transition hover:shadow-sm">
      <div className="flex items-start gap-3">
        <div
          aria-hidden="true"
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-50)] text-sm font-semibold text-[var(--color-brand-700)]"
        >
          {getInitials(doctor.displayName)}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold leading-6">{doctor.displayName}</h3>

          <p
            className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-brand-700)]"
            title="Credentials reviewed by ForCareBook"
          >
            <BadgeCheck className="size-3.5" aria-hidden="true" />
            Verified
          </p>

          <p className="mt-1 text-sm text-muted-foreground">
            {getSpecialtyNames(doctor).join(", ") || "General practice"}
          </p>
        </div>
      </div>

      <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
        <Building2 className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate" title={allLocations}>
          {locationLabel}
        </span>
      </p>

      <div className="mt-4 flex justify-end border-t pt-4">
        <Button asChild size="sm">
          <Link href={cta.href} aria-label={`${cta.label} - ${doctor.displayName}`}>
            {cta.label}
          </Link>
        </Button>
      </div>
    </article>
  );
}
