"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PublicShell } from "@/components/layouts/PublicShell";

type ErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function DoctorProfileError({ reset }: ErrorProps) {
  return (
    <PublicShell>
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-xl border bg-card p-10 text-center">
          <h1 className="text-xl font-semibold">We couldn&apos;t load this profile</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Please try again. If the problem continues, browse the doctor list instead.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button type="button" onClick={reset}>
              Try again
            </Button>
            <Button asChild variant="outline">
              <Link href="/doctors">Browse doctors</Link>
            </Button>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
