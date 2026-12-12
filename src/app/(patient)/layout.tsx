"use client";

import type { ReactNode } from "react";

export default function PatientLayout({ children }: { children: ReactNode }) {
  return <div data-surface="patient">{children}</div>;
}
