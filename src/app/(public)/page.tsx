import { API_ORIGIN } from "@/lib/api/origin";
import type { Metadata } from "next";
import { Navbar } from "@/components/home/Navbar";
import { HeroSection } from "@/components/home/HeroSection";
import { PopularSpecialties } from "@/components/home/PopularSpecialties";
import { FeaturedDoctors } from "@/components/home/FeaturedDoctors";
import { HowItWorks } from "@/components/home/HowItWorks";
import { PartnerClinics } from "@/components/home/PartnerClinics";
import { FaqSection } from "@/components/home/FaqSection";
import { Footer } from "@/components/home/Footer";
import type { ClinicSummary, DoctorSummary, PageMeta, SpecialtySummary } from "@/types/api";

export const metadata: Metadata = {
  title: "ForCareBook — Book verified doctors in Bangladesh",
  description: "Search verified doctors, see availability, and pay at the clinic."
};


async function fetchPublic<T>(path: string): Promise<T[]> {
  try {
    const response = await fetch(`${API_ORIGIN}/api/v1${path}`, { cache: "no-store" });
    if (!response.ok) return [];
    const payload = (await response.json()) as { data: T[]; meta?: PageMeta };
    return payload.data;
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [specialties, doctors, clinics] = await Promise.all([
    fetchPublic<SpecialtySummary>("/specialties?pageSize=6"),
    fetchPublic<DoctorSummary>("/doctors?pageSize=3"),
    fetchPublic<ClinicSummary>("/clinics?pageSize=3")
  ]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main>
        <HeroSection />
        <PopularSpecialties items={specialties} />
        <FeaturedDoctors items={doctors} />
        <HowItWorks />
        <PartnerClinics items={clinics} />
        <FaqSection />
      </main>

      <Footer />
    </div>
  );
}
