import Link from "next/link";
import { HeartPulse } from "lucide-react";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 text-foreground">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <HeartPulse className="size-5" aria-hidden="true" />
      </span>
      <span className="text-base font-semibold tracking-tight">ForCareBook</span>
    </Link>
  );
}
