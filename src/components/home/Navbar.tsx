"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { AccountMenu } from "@/components/auth/AccountMenu";
import { useSession } from "@/components/auth/SessionProvider";
import { Logo } from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";
import { NAV_LINKS } from "@/constants/home";
import { roleHome } from "@/lib/auth/roles";

function AuthNavSkeleton() {
  return (
    <div className="flex items-center gap-2" aria-hidden="true">
      <div className="h-9 w-16 animate-pulse rounded-md bg-[var(--color-bg-subtle)]" />
      <div className="h-9 w-20 animate-pulse rounded-md bg-[var(--color-bg-subtle)]" />
    </div>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { session } = useSession();

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden min-w-40 items-center justify-end gap-2 md:flex">
          {session === undefined ? (
            <AuthNavSkeleton />
          ) : session === null ? (
            <>
              <Button asChild variant="ghost">
                <Link href="/sign-in">Sign in</Link>
              </Button>
              <Button asChild>
                <Link href="/register">Register</Link>
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost">
                <Link href={roleHome(session.role)}>Dashboard</Link>
              </Button>
              <AccountMenu />
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {session !== undefined && session !== null ? <AccountMenu /> : null}
          <button
            type="button"
            onClick={() => setOpen((current) => !current)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="inline-flex size-10 items-center justify-center rounded-lg border text-muted-foreground"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t bg-background px-4 pb-4 md:hidden">
          <nav className="flex flex-col py-2" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-2 py-2.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {session === undefined ? (
            <div className="mt-2 flex gap-2">
              <AuthNavSkeleton />
            </div>
          ) : session === null ? (
            <div className="mt-2 flex gap-2">
              <Button asChild variant="outline" className="flex-1">
                <Link href="/sign-in" onClick={() => setOpen(false)}>
                  Sign in
                </Link>
              </Button>
              <Button asChild className="flex-1">
                <Link href="/register" onClick={() => setOpen(false)}>
                  Register
                </Link>
              </Button>
            </div>
          ) : (
            <div className="mt-2 grid gap-1" onClick={() => setOpen(false)}>
              <Link
                href={roleHome(session.role)}
                className="flex min-h-11 items-center rounded-md px-2 text-sm font-medium hover:bg-muted"
              >
                Dashboard
              </Link>
              <Link
                href="/account"
                className="flex min-h-11 items-center rounded-md px-2 text-sm text-muted-foreground hover:bg-muted"
              >
                Account settings
              </Link>
              <AccountMenu variant="menu" />
            </div>
          )}
        </div>
      ) : null}
    </header>
  );
}
