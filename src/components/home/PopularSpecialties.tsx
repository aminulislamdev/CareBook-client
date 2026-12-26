import Link from "next/link";
import { Stethoscope } from "lucide-react";
import { SectionHeading } from "@/components/home/SectionHeading";
import type { SpecialtySummary } from "@/types/api";

export function PopularSpecialties({ items }: { items: SpecialtySummary[] }) {
  return (
    <section id="specialties" className="border-b bg-muted/30 py-14">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Popular specialties"
          subtitle="Browse verified specialists by medical department."
          action={{ label: "View all specialties", href: "/specialties" }}
        />

        {items.length === 0 ? (
          <p className="mt-6 text-sm text-muted-foreground">No active specialties yet.</p>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {items.map((item) => (
              <Link
                key={item.id}
                href={`/specialties/${item.slug}`}
                className="group rounded-xl border bg-card p-4 transition hover:border-primary/40 hover:shadow-sm"
              >
                <Stethoscope className="size-5 text-primary" aria-hidden="true" />
                <p className="mt-3 text-sm font-medium">{item.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{item.description ?? "Browse doctors"}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
