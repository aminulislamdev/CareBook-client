import type { Metadata } from "next";
import { Footer } from "@/components/home/Footer";
import { Navbar } from "@/components/home/Navbar";

export const metadata: Metadata = { title: "Terms of use — ForCareBook" };

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-semibold tracking-tight">Terms of use</h1>
        <p className="mt-2 text-xs text-muted-foreground">Draft terms · version 0.1</p>
        <div className="mt-6 space-y-4 text-sm leading-7 text-muted-foreground">
          <p>
            ForCareBook helps patients book appointments with verified doctors and clinics. The
            platform is not a medical provider and does not offer diagnosis, prescriptions,
            emergency care, or telemedicine.
          </p>
          <p>
            Some slots confirm instantly; others require the doctor&apos;s approval. A booking is
            subject to the applicable cancellation and rescheduling policy, and consultation fees
            are paid directly at the clinic.
          </p>
          <p>
            Doctors and clinics must provide accurate credentials and maintain current availability.
            Verification may be revoked if information is found to be inaccurate.
          </p>
          <p>
            Detailed cancellation windows and policy versions are recorded with each appointment
            once approved.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
