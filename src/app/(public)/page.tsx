"use client";

import { Navbar } from "@/components/home/Navbar";
import { HeroSection } from "@/components/home/HeroSection";
import { PopularSpecialties } from "@/components/home/PopularSpecialties";
import { FeaturedDoctors } from "@/components/home/FeaturedDoctors";
import { HowItWorks } from "@/components/home/HowItWorks";
import { PartnerClinics } from "@/components/home/PartnerClinics";
import { FaqSection } from "@/components/home/FaqSection";
import { Footer } from "@/components/home/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main>
        <HeroSection />
        <PopularSpecialties />
        <FeaturedDoctors />
        <HowItWorks />
        <PartnerClinics />
        <FaqSection />
      </main>

      <Footer />
    </div>
  );
}
