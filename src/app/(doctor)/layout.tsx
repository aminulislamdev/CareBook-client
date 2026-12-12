"use client";

import type { ReactNode } from "react";

export default function DoctorLayout({ children }: { children: ReactNode }) {
  return <div data-surface="doctor">{children}</div>;
}
