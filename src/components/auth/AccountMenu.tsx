"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Separator } from "radix-ui";
import { toast } from "react-toastify";
import { useSession } from "@/components/auth/SessionProvider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { roleHome, roleLabel } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function AccountMenu({ variant = "avatar" }: { variant?: "avatar" | "menu" }) {
  const { session, setSession } = useSession();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  if (session === null || session === undefined) {
    return null;
  }

  async function signOut() {
    setSigningOut(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/sign-out", {
        method: "POST",
        headers: { origin: window.location.origin }
      });

      if (response.status === 401) {
        setSession(null);
        setOpen(false);
        router.push(`/sign-in?returnTo=${encodeURIComponent(pathname)}`);
        return;
      }
      if (!response.ok) {
        setError("Could not sign out. Try again.");
        return;
      }

      setSession(null);
      setOpen(false);
      toast.success("Signed out");
      router.push("/");
      router.refresh();
    } catch {
      setError("Could not sign out. Check your connection and try again.");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {variant === "avatar" ? (
          <button
            type="button"
            aria-label={`Account menu, ${session.displayName}`}
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-50)] text-xs font-semibold text-[var(--color-brand-700)] outline-none transition hover:ring-2 hover:ring-[var(--color-brand-300)] focus-visible:ring-2 focus-visible:ring-[var(--color-brand-600)] focus-visible:ring-offset-2"
          >
            {initials(session.displayName)}
          </button>
        ) : (
          <button
            type="button"
            aria-label={`Account menu, ${session.displayName}`}
            className="flex w-full items-center gap-3 rounded-md px-2 py-2.5 text-left text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <span className="flex size-9 items-center justify-center rounded-full bg-[var(--color-brand-50)] text-xs font-semibold text-[var(--color-brand-700)]">
              {initials(session.displayName)}
            </span>
            <span className="min-w-0 flex-1 truncate">{session.displayName}</span>
            <span className="text-xs text-muted-foreground">Account menu</span>
          </button>
        )}
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {session.displayName} · {roleLabel(session.role)}
          </DialogTitle>
          <DialogDescription>{session.email ?? "No email on file"}</DialogDescription>
        </DialogHeader>

        <Separator.Root className="my-2 h-px w-full bg-border" />

        <div className="grid gap-1">
          <Link
            href={roleHome(session.role)}
            onClick={() => setOpen(false)}
            className="rounded-md px-2 py-2 text-sm transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-600)]"
          >
            Dashboard
          </Link>
          {/* TODO(UR-ACCT-01): link to the real /account settings page. */}
          <Link
            href="/account"
            onClick={() => setOpen(false)}
            className="rounded-md px-2 py-2 text-sm transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-600)]"
          >
            Account settings
          </Link>
        </div>

        <Separator.Root className="my-2 h-px w-full bg-border" />

        {error !== null ? (
          <p role="status" aria-live="polite" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}

        <DialogFooter>
          <Button
            type="button"
            variant="ghost"
            className={cn("text-destructive hover:text-destructive")}
            onClick={signOut}
            disabled={signingOut}
            aria-busy={signingOut}
          >
            {signingOut ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            Sign out
          </Button>
        </DialogFooter>

        <p className="sr-only" aria-live="polite">
          {signingOut ? "Signing out" : ""}
        </p>
      </DialogContent>
    </Dialog>
  );
}
