import type { Metadata } from "next";
import { Footer } from "@/components/home/Footer";
import { Navbar } from "@/components/home/Navbar";

export const metadata: Metadata = { title: "Privacy notice — ForCareBook" };

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-semibold tracking-tight">Privacy notice</h1>
        <p className="mt-2 text-xs text-muted-foreground">Draft notice · version 0.1</p>
        <div className="mt-6 space-y-4 text-sm leading-7 text-muted-foreground">
          <p>
            ForCareBook collects the information needed to arrange appointments: your name, contact
            details, and booking history. Doctor credentials are collected for verification and are
            reviewed by platform administrators.
          </p>
          <p>
            Access to appointment data is scoped by role: patients see their own appointments,
            doctors see their own appointments, clinics see appointments at their own clinic, and
            administrators act under an audited trail.
          </p>
          <p>
            ForCareBook does not store diagnoses, prescriptions, laboratory results, or medical
            records. Payment is made directly at the clinic; no card or wallet details are collected.
          </p>
          <p>
            Retention and legal compliance details are under review. Questions can be submitted
            through the support page.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
