"use client";

import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";

type GoogleSignUpButtonProps = {
  mode?: "sign-up" | "sign-in";
};

export function GoogleSignUpButton({ mode = "sign-up" }: GoogleSignUpButtonProps) {
  const action = mode === "sign-in" ? "sign-in" : "sign-up";

  return (
    <Button
      type="button"
      variant="outline"
      className="h-10 w-full gap-2"
      onClick={() => toast.info(`Google ${action} is not connected yet.`)}
    >
      <span aria-hidden="true" className="text-base font-bold text-[#4285F4]">
        G
      </span>
      Continue with Google
    </Button>
  );
}
