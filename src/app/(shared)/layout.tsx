"use client";

import type { ReactNode } from "react";

export default function SharedLayout({ children }: { children: ReactNode }) {
  return <div data-surface="shared">{children}</div>;
}
