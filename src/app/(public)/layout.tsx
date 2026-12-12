"use client";

import type { ReactNode } from "react";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div data-surface="public">
      <header>ForCareBook</header>
      <main>{children}</main>
    </div>
  );
}
