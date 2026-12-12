"use client";

import { BadgeCheck, MapPin, Search, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TRUST_POINTS } from "@/constants/home";

export function HeroSection() {
  return (
    <section className="border-b bg-background">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-16">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-brand-200)] bg-[var(--color-brand-50)] px-3 py-1 text-xs font-medium text-[var(--color-brand-700)]">
            <BadgeCheck className="size-3.5" aria-hidden="true" />
            BMDC Verified Doctors · Pay at Clinic
          </span>

          <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
            Book verified doctors across Bangladesh without the wait.
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
            Search by specialty, area, or doctor name. Check real chamber availability in Dhaka,
            Chattogram, and Sylhet, and pay directly at the clinic on arrival.
          </p>

          <form
            onSubmit={(event) => event.preventDefault()}
            className="mt-6 rounded-xl border bg-card p-4 shadow-sm"
          >
            <div className="grid gap-3 md:grid-cols-[1.2fr_1fr_auto] md:items-end">
              <div className="space-y-1.5">
                <Label htmlFor="hero-specialty" className="text-xs">
                  Doctor or specialty
                </Label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    id="hero-specialty"
                    placeholder="Cardiology, Dr. Farhana..."
                    className="h-10 pl-9"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="hero-area" className="text-xs">
                  Area / City
                </Label>
                <div className="relative">
                  <MapPin
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <select
                    id="hero-area"
                    className="h-10 w-full appearance-none rounded-lg border border-input bg-transparent pl-9 pr-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <option>All areas</option>
                    <option>Dhaka</option>
                    <option>Chattogram</option>
                    <option>Sylhet</option>
                  </select>
                </div>
              </div>

              <Button type="submit" className="h-10 w-full md:w-auto">
                Find Doctors
              </Button>
            </div>
          </form>

          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
            {TRUST_POINTS.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Icon className="size-3.5 text-[var(--color-brand-600)]" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-[var(--color-brand-50)] via-background to-[var(--color-brand-100)] p-5 sm:p-8">
          <div
            className="absolute -right-10 -top-10 size-40 rounded-full bg-[var(--color-brand-200)]/50 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative rounded-xl border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Stethoscope className="size-6" aria-hidden="true" />
              </span>
              <div>
                <p className="font-semibold">Verified specialist care</p>
                <p className="text-xs text-muted-foreground">
                  Trusted profiles, clear availability
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border bg-background p-3">
                <p className="text-xs font-medium">Instant &amp; approval slots</p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Know before you book
                </p>
              </div>
              <div className="rounded-lg border bg-background p-3">
                <p className="text-xs font-medium">Pay at the clinic</p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  No advance online payment
                </p>
              </div>
              <div className="rounded-lg border bg-background p-3 sm:col-span-2">
                <p className="text-xs font-medium">Dhaka · Chattogram · Sylhet</p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Chamber availability in one place
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
