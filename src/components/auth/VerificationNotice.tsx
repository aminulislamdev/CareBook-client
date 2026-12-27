import { Info } from "lucide-react";

export function VerificationNotice() {
  return (
    <div className="flex gap-3 rounded-lg border bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <p>
        Self-registration creates a <span className="font-medium text-foreground">Patient</span>{" "}
        account with your Bangladesh mobile number. Doctor and clinic accounts are provisioned by
        the platform administrator.
      </p>
    </div>
  );
}
