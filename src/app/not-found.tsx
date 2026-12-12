"use client";

import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <h1>We couldn&apos;t find that page</h1>
      <p>The link may be old, or the doctor may no longer be listed.</p>
      <Link href="/doctors">Search doctors</Link>
    </main>
  );
}
