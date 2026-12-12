"use client";

import type { ReactNode } from "react";

export default function ClinicLayout({ children }: { children: ReactNode }) {
  return <div data-surface="clinic">{children}</div>;
}
