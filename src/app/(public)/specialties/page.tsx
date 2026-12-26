import type { Metadata } from "next";
import Link from "next/link";
import { Stethoscope } from "lucide-react";
import { Footer } from "@/components/home/Footer";
import { Navbar } from "@/components/home/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { API_ORIGIN } from "@/lib/api/origin";
import type { SpecialtySummary } from "@/types/api";

export const metadata: Metadata = {
  title: "Specialties — ForCareBook",
  description: "Browse medical specialties and find verified doctors."
};

export default async function SpecialtiesPage() {
  let items: SpecialtySummary[] = [];
  let failed = false;
  try {
    const response = await fetch(`${API_ORIGIN}/api/v1/specialties?pageSize=100`, {
      cache: "no-store"
    });
    if (!response.ok) {
      failed = true;
    } else {
      items = ((await response.json()) as { data: SpecialtySummary[] }).data;
    }
  } catch {
    failed = true;
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-semibold tracking-tight">Medical specialties</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Choose a specialty to browse verified doctors accepting appointments.
        </p>

        {failed ? (
          <p role="alert" className="mt-8 rounded-xl border bg-card p-6 text-sm text-muted-foreground">
            Specialties are temporarily unavailable. Please try again later.
          </p>
        ) : items.length === 0 ? (
          <p className="mt-8 rounded-xl border bg-card p-8 text-sm text-muted-foreground">
            No active specialties yet.
          </p>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <Link key={item.id} href={`/specialties/${item.slug}`}>
                <Card className="h-full transition hover:border-[var(--color-brand-300)] hover:shadow-sm">
                  <CardContent className="p-5">
                    <Stethoscope className="size-5 text-[var(--color-brand-600)]" aria-hidden="true" />
                    <h2 className="mt-3 font-semibold">{item.name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{item.description ?? "Browse doctors"}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
