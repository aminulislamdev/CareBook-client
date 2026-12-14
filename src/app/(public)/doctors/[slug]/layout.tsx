import type { ReactNode } from "react";
import { notFound } from "next/navigation";

const API_ORIGIN = process.env.API_URL ?? "http://localhost:8000";

type DoctorProfileLayoutProps = {
  children: ReactNode;
  params: Promise<{ slug: string }>;
};

/**
 * Resolve the doctor before the page's loading boundary streams. This keeps an
 * unknown or malformed profile a real HTTP 404 instead of a streamed not-found UI.
 * The identical fetch is memoized with the one in page.tsx for the same request.
 */
export default async function DoctorProfileLayout({
  children,
  params
}: DoctorProfileLayoutProps) {
  const { slug } = await params;
  const response = await fetch(
    `${API_ORIGIN}/api/v1/doctors/${encodeURIComponent(slug)}`,
    { cache: "no-store" }
  );

  if (response.status === 400 || response.status === 404) {
    notFound();
  }

  return children;
}
