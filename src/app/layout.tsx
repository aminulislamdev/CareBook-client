import type { ReactNode } from "react";
import "react-toastify/ReactToastify.css";
import "./globals.css";
import { Geist } from "next/font/google";
import { SessionProvider } from "@/components/auth/SessionProvider";
import { ToastHost } from "@/components/auth/ToastHost";
import { getNavSession } from "@/lib/auth/session";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata = {
  title: "ForCareBook",
  description: "Healthcare appointment booking in Bangladesh"
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const initialSession = await getNavSession();

  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body>
        <SessionProvider initialSession={initialSession}>{children}</SessionProvider>
        <ToastHost />
      </body>
    </html>
  );
}
