import Link from "next/link";
import { SectionHeading } from "@/components/home/SectionHeading";
import { SPECIALTIES } from "@/constants/home";

export function PopularSpecialties() {
  return (
    <section id="specialties" className="border-b bg-muted/30 py-14">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Popular specialties"
          subtitle="Browse verified specialists by medical department."
          action={{ label: "View all specialties", href: "/specialties" }}
        />

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {SPECIALTIES.map(({ name, description, icon: Icon }) => (
            <Link
              key={name}
              href="/specialties"
              className="group rounded-xl border bg-card p-4 transition hover:border-primary/40 hover:shadow-sm"
            >
              <Icon className="size-5 text-primary" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium">{name}</p>
              <p className="mt-1 text-xs text-muted-foreground">{description}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
