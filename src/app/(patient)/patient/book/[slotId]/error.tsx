"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FocusedFlowShell } from "@/components/layouts/FocusedFlowShell";

type ErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function BookingReviewError({ reset }: ErrorProps) {
  return (
    <FocusedFlowShell title="Book appointment" backHref="/doctors">
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <div className="rounded-xl border bg-card p-10 text-center">
          <h1 className="text-xl font-semibold">We couldn&apos;t load this booking</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Nothing was changed. Try again, or go back to the doctor profile.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button type="button" onClick={reset}>
              Try again
            </Button>
            <Button asChild variant="outline">
              <Link href="/doctors">Find doctors</Link>
            </Button>
          </div>
        </div>
      </div>
    </FocusedFlowShell>
  );
}
