import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type FocusedFlowShellProps = {
  children: ReactNode;
  title: string;
  backHref: string;
};

/** Minimal shell for booking, auth, and verification flows. */
export function FocusedFlowShell({ children, title, backHref }: FocusedFlowShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center gap-3 px-4 sm:px-6">
          <Link
            href={backHref}
            aria-label="Back to doctor profile"
            className="flex size-9 items-center justify-center rounded-md border border-[var(--color-border-default)] transition hover:bg-[var(--color-bg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-600)] focus-visible:ring-offset-2"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
          <p className="font-semibold">{title}</p>
          <Link href="/" className="ml-auto text-sm font-medium text-[var(--color-text-brand)]">
            ForCareBook
          </Link>
        </div>
      </header>
      <main id="main-content" className="flex-1">
        {children}
      </main>
    </div>
  );
}
