import type { ReactNode } from "react";
import Link from "next/link";
import { CalendarDays, LayoutDashboard, Search, UserRound } from "lucide-react";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";

const NAV_ITEMS = [
  { href: "/patient", label: "Overview", icon: LayoutDashboard },
  { href: "/doctors", label: "Find doctors", icon: Search },
  { href: "/patient/appointments", label: "My appointments", icon: CalendarDays },
  { href: "/account", label: "Account settings", icon: UserRound }
];

export function PatientShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <nav
        aria-label="Patient navigation"
        className="border-b bg-card"
      >
        <div className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 sm:px-6">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2 whitespace-nowrap px-3 py-3 text-sm font-medium text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-600)]"
              >
                <Icon className="size-4" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
