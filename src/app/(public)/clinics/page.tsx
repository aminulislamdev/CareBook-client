import type { Metadata } from "next";
import Link from "next/link";
import { Building2, MapPin } from "lucide-react";
import { Footer } from "@/components/home/Footer";
import { Navbar } from "@/components/home/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { API_ORIGIN } from "@/lib/api/origin";
import type { ClinicSummary, PageMeta } from "@/types/api";

export const metadata: Metadata = {
  title: "Partner clinics — ForCareBook",
  description: "Browse verified partner clinics in Bangladesh."
};

type ClinicListEntry = ClinicSummary & {
  address?: { city?: string; area?: string };
};

export default async function ClinicsPage() {
  let items: ClinicListEntry[] = [];
  let failed = false;
  try {
    const response = await fetch(`${API_ORIGIN}/api/v1/clinics?pageSize=100`, {
      cache: "no-store"
    });
    if (!response.ok) {
      failed = true;
    } else {
      items = ((await response.json()) as { data: ClinicListEntry[]; meta: PageMeta }).data;
    }
  } catch {
    failed = true;
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-semibold tracking-tight">Verified partner clinics</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Clinics reviewed before listing on ForCareBook.
        </p>

        {failed ? (
          <p role="alert" className="mt-8 rounded-xl border bg-card p-6 text-sm text-muted-foreground">
            Clinics are temporarily unavailable. Please try again later.
          </p>
        ) : items.length === 0 ? (
          <p className="mt-8 rounded-xl border bg-card p-8 text-sm text-muted-foreground">
            No verified clinics yet.
          </p>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {items.map((clinic) => (
              <Link key={clinic.id} href={`/clinics/${clinic.slug}`}>
                <Card className="h-full transition hover:border-[var(--color-brand-300)] hover:shadow-sm">
                  <CardContent className="p-5">
                    <Building2 className="size-5 text-[var(--color-brand-600)]" aria-hidden="true" />
                    <h2 className="mt-3 font-semibold">{clinic.name}</h2>
                    <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="size-3.5" aria-hidden="true" />
                      {[clinic.address?.area, clinic.address?.city].filter(Boolean).join(", ") || "Bangladesh"}
                    </p>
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
