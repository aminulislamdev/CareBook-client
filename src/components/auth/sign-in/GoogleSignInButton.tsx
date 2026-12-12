"use client";

import { GoogleSignUpButton } from "@/components/auth/GoogleSignUpButton";

/** Sign-in variant of the shared Google button - reuses the existing UI. */
export function GoogleSignInButton() {
  return <GoogleSignUpButton mode="sign-in" />;
}
