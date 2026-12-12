"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

type RememberMeProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

export function RememberMe({ checked, onCheckedChange }: RememberMeProps) {
  return (
    <div className="flex items-center gap-2">
      <Checkbox
        id="remember-me"
        checked={checked}
        onCheckedChange={(value) => onCheckedChange(value === true)}
      />
      <Label htmlFor="remember-me" className="text-sm font-normal text-muted-foreground">
        Keep me signed in on this device
      </Label>
    </div>
  );
}
