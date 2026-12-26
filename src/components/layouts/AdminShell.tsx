import type { ReactNode } from "react";
import Link from "next/link";
import {
  BarChart3,
  Building2,
  ClipboardCheck,
  Flag,
  LayoutDashboard,
  ScrollText,
  Settings,
  Stethoscope,
  Users
} from "lucide-react";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";

const ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/verification", label: "Verification", icon: ClipboardCheck },
  { href: "/admin/clinics", label: "Clinics", icon: Building2 },
  { href: "/admin/specialties", label: "Specialties", icon: Stethoscope },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/complaints", label: "Complaints", icon: Flag },
  { href: "/admin/configuration", label: "Configuration", icon: Settings },
  { href: "/admin/audit", label: "Audit trail", icon: ScrollText }
];

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <nav aria-label="Admin navigation" className="border-b bg-card">
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6">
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
