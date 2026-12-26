"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { FocusedFlowShell } from "@/components/layouts/FocusedFlowShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth/auth-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const { error: resetError } = await authClient.requestPasswordReset({
        email: email.trim(),
        redirectTo: "/reset-password"
      });

      if (resetError) {
        setError(resetError.message || "Could not request a password reset.");
        return;
      }

      setSent(true);
    } catch {
      setError("Could not reach the authentication service. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <FocusedFlowShell title="Reset password" backHref="/sign-in">
      <div className="mx-auto w-full max-w-md px-4 py-12 sm:px-6">
        {sent ? (
          <div className="rounded-xl border bg-card p-6 text-center">
            <CheckCircle2 className="mx-auto size-8 text-[var(--color-brand-600)]" aria-hidden="true" />
            <h1 className="mt-4 text-xl font-semibold">Check your email</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              If an account exists for that address, a password reset link has been sent.
            </p>
            <Button asChild className="mt-6">
              <Link href="/sign-in">Back to sign in</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="rounded-xl border bg-card p-6">
            <h1 className="text-xl font-semibold">Forgot your password?</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Enter your account email and we will send a reset link.
            </p>
            <div className="mt-6 space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            {error !== null ? (
              <p role="alert" className="mt-4 text-sm text-destructive">
                {error}
              </p>
            ) : null}
            <Button type="submit" className="mt-6 w-full" disabled={submitting}>
              {submitting ? "Sending…" : "Send reset link"}
            </Button>
            <p className="mt-4 text-center text-sm text-muted-foreground">
              <Link href="/sign-in" className="underline">
                Back to sign in
              </Link>
            </p>
          </form>
        )}
      </div>
    </FocusedFlowShell>
  );
}
