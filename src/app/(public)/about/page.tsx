import type { Metadata } from "next";
import { Footer } from "@/components/home/Footer";
import { Navbar } from "@/components/home/Navbar";

export const metadata: Metadata = { title: "About — ForCareBook" };

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-semibold tracking-tight">About ForCareBook</h1>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">
          ForCareBook is a healthcare appointment booking platform for Bangladesh. It connects
          patients with verified individual doctors and clinics so they can discover availability,
          book a slot, and pay directly at the clinic on arrival.
        </p>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">
          Doctor credentials and clinic information are reviewed before public listing. The platform
          coordinates appointments only — it does not provide diagnosis, prescriptions, medical
          records, telemedicine, or online payment processing.
        </p>
      </main>
      <Footer />
    </div>
  );
}
