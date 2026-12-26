import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/home/Footer";
import { Navbar } from "@/components/home/Navbar";
import { Button } from "@/components/ui/button";
import { API_ORIGIN } from "@/lib/api/origin";
import { parseSlug } from "@/lib/validation/slug";
import type { SpecialtySummary } from "@/types/api";

type Props = { params: Promise<{ specialtySlug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { specialtySlug } = await params;
  if (!parseSlug(specialtySlug)) return { title: "Specialty — ForCareBook" };
  try {
    const response = await fetch(`${API_ORIGIN}/api/v1/specialties/${specialtySlug}`, {
      cache: "no-store"
    });
    if (response.ok) {
      const { data } = (await response.json()) as { data: SpecialtySummary };
      return { title: `${data.name} doctors — ForCareBook`, description: data.description ?? undefined };
    }
  } catch {
    // Fall back to generic metadata.
  }
  return { title: "Specialty — ForCareBook" };
}

export default async function SpecialtyDetailPage({ params }: Props) {
  const { specialtySlug } = await params;
  if (!parseSlug(specialtySlug)) notFound();

  let specialty: SpecialtySummary | null = null;
  try {
    const response = await fetch(`${API_ORIGIN}/api/v1/specialties/${specialtySlug}`, {
      cache: "no-store"
    });
    if (response.status === 404) notFound();
    if (response.ok) {
      specialty = ((await response.json()) as { data: SpecialtySummary }).data;
    } else {
      notFound();
    }
  } catch {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-brand-700)]">
          Specialty
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">{specialty?.name}</h1>
        {specialty?.description !== null && specialty?.description !== undefined ? (
          <p className="mt-2 text-sm text-muted-foreground">{specialty.description}</p>
        ) : null}
        <div className="mt-6">
          <Button asChild>
            <Link
              href={`/doctors?specialtyId=${encodeURIComponent(specialty?.id ?? "")}`}
            >
              Browse {specialty?.name ?? "specialist"} doctors
            </Link>
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
