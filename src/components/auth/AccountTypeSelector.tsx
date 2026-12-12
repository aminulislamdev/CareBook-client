"use client";

import { ACCOUNT_TYPES } from "@/constants/auth";
import { cn } from "@/lib/utils";
import type { AccountType } from "@/types/auth";

type AccountTypeSelectorProps = {
  value: AccountType;
  onChange: (value: AccountType) => void;
  disabled?: boolean;
};

export function AccountTypeSelector({ value, onChange, disabled = false }: AccountTypeSelectorProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Account type"
      className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1"
    >
      {ACCOUNT_TYPES.map((type) => {
        const selected = type.value === value;

        return (
          <button
            key={type.value}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => onChange(type.value)}
            className={cn(
              "rounded-md px-2 py-2 text-sm font-medium transition-colors",
              selected
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-background/70 hover:text-foreground"
            )}
          >
            {type.label}
          </button>
        );
      })}
    </div>
  );
}
