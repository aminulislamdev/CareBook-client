import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FocusedFlowShell } from "@/components/layouts/FocusedFlowShell";

export default function BookingSlotNotFound() {
  return (
    <FocusedFlowShell title="Book appointment" backHref="/doctors">
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <div className="rounded-xl border bg-card p-10 text-center">
          <h1 className="text-xl font-semibold">This slot is unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            The booking link is invalid or the time is no longer offered.
          </p>
          <Button asChild className="mt-6">
            <Link href="/doctors">Find doctors</Link>
          </Button>
        </div>
      </div>
    </FocusedFlowShell>
  );
}
