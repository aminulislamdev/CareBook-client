import type { ReactNode } from "react";
import Link from "next/link";
import { Building2, CalendarDays, ClipboardList, LayoutDashboard, UserRound, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";

const ITEMS = [
  { href: "/doctor", label: "Overview", icon: LayoutDashboard },
  { href: "/doctor/requests", label: "Requests", icon: ClipboardList },
  { href: "/doctor/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/doctor/availability", label: "Availability", icon: CalendarDays },
  { href: "/doctor/associations", label: "Clinic invitations", icon: Building2 },
  { href: "/doctor/profile", label: "Profile", icon: UserRound },
  { href: "/doctor/verification", label: "Verification", icon: ShieldCheck }
];

export function ProviderShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <nav aria-label="Doctor navigation" className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 sm:px-6">
          {ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2 whitespace-nowrap px-3 py-3 text-sm font-medium text-muted-foreground transition hover:text-foreground"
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
