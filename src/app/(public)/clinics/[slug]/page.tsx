import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Building2, MapPin, Phone } from "lucide-react";
import { Footer } from "@/components/home/Footer";
import { Navbar } from "@/components/home/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { API_ORIGIN } from "@/lib/api/origin";
import { parseSlug } from "@/lib/validation/slug";
import type { ClinicSummary } from "@/types/api";

type ClinicPublic = ClinicSummary & {
  description: string | null;
  address: { line1: string; area: string; city: string; district: string; postalCode: string | null };
  contact: { phone: string; email: string | null };
};

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!parseSlug(slug)) return { title: "Clinic — ForCareBook" };
  try {
    const response = await fetch(`${API_ORIGIN}/api/v1/clinics/${slug}`, { cache: "no-store" });
    if (response.ok) {
      const { data } = (await response.json()) as { data: ClinicPublic };
      return { title: `${data.name} — ForCareBook`, description: data.description ?? undefined };
    }
  } catch {
    // Fall back to generic metadata.
  }
  return { title: "Clinic — ForCareBook" };
}

export default async function ClinicDetailPage({ params }: Props) {
  const { slug } = await params;
  if (!parseSlug(slug)) notFound();

  let clinic: ClinicPublic;
  try {
    const response = await fetch(`${API_ORIGIN}/api/v1/clinics/${slug}`, { cache: "no-store" });
    if (response.status === 404) notFound();
    if (!response.ok) notFound();
    clinic = ((await response.json()) as { data: ClinicPublic }).data;
  } catch {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-brand-700)]">
          <Building2 className="size-4" aria-hidden="true" />
          Verified clinic
        </div>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{clinic.name}</h1>
        {clinic.description !== null ? (
          <p className="mt-2 text-sm text-muted-foreground">{clinic.description}</p>
        ) : null}

        <Card className="mt-6">
          <CardContent className="space-y-3 p-5 text-sm">
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span>
                {clinic.address.line1}, {clinic.address.area}, {clinic.address.city},{" "}
                {clinic.address.district}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              {clinic.contact.phone}
            </p>
          </CardContent>
        </Card>

        <div className="mt-6">
          <Button asChild>
            <Link href="/doctors">Find doctors at this clinic</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
