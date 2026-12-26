import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { PublicShell } from "@/components/layouts/PublicShell";
import { Button } from "@/components/ui/button";

export default function ForbiddenPage() {
  return (
    <PublicShell>
      <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
        <ShieldAlert className="size-10 text-[var(--color-brand-600)]" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-semibold">You don&apos;t have access to this page</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your account role does not permit this action. If you believe this is a mistake, contact support.
        </p>
        <Button asChild className="mt-6">
          <Link href="/">Go home</Link>
        </Button>
      </main>
    </PublicShell>
  );
}
