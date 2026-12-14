import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PublicShell } from "@/components/layouts/PublicShell";

export default function DoctorNotFound() {
  return (
    <PublicShell>
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-xl border bg-card p-10 text-center">
          <h1 className="text-xl font-semibold">Doctor unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This profile is not published, or the link is no longer valid.
          </p>
          <Button asChild className="mt-6">
            <Link href="/doctors">Search doctors</Link>
          </Button>
        </div>
      </div>
    </PublicShell>
  );
}
