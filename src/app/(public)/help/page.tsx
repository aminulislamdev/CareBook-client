import type { Metadata } from "next";
import Link from "next/link";
import { FaqSection } from "@/components/home/FaqSection";
import { Footer } from "@/components/home/Footer";
import { Navbar } from "@/components/home/Navbar";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Help — ForCareBook" };

export default function HelpPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main id="main-content" className="flex-1">
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <h1 className="text-3xl font-semibold tracking-tight">Help &amp; support</h1>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Need help with a booking, verification, or your account? Submit a report from your
            account&apos;s Support page and the platform team will review it.
          </p>
          <Button asChild className="mt-5">
            <Link href="/support">Submit a support report</Link>
          </Button>
        </div>
        <FaqSection />
      </main>
      <Footer />
    </div>
  );
}
