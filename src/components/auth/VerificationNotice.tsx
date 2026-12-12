import { Info } from "lucide-react";

export function VerificationNotice() {
  return (
    <div className="flex gap-3 rounded-lg border bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <p>
        <span className="font-medium text-foreground">Registering as a Doctor or Clinic?</span>{" "}
        Account creation comes first. BMDC or facility verification is completed inside your dashboard.
      </p>
    </div>
  );
}
