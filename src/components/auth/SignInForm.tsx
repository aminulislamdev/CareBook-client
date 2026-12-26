"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { RememberMe } from "@/components/auth/RememberMe";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth/auth-client";

type SignInFormErrors = {
  email?: string;
  password?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Native validation - no Zod or Yup. */
export function validateSignInForm(values: { email: string; password: string }): SignInFormErrors {
  const errors: SignInFormErrors = {};

  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (values.password.length === 0) {
    errors.password = "Enter your password.";
  }

  return errors;
}

export function SignInForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<SignInFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const nextErrors = validateSignInForm({ email, password });
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
        rememberMe
      });

      if (error) {
        const message = error.message || "Could not sign you in.";
        if (/invalid|credentials/i.test(message)) {
          setErrors({ password: "Incorrect email or password." });
        }
        toast.error(message);
        return;
      }

      toast.success("Signed in successfully.");
      const returnTo = new URLSearchParams(window.location.search).get("returnTo");
      router.push(
        returnTo !== null && returnTo.startsWith("/") && !returnTo.startsWith("//")
          ? returnTo
          : "/"
      );
    } catch {
      toast.error("Could not reach the authentication service. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email">Email address</Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="tariqul.islam@example.com"
          autoComplete="email"
          className="h-10"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setErrors((current) => ({ ...current, email: undefined }));
          }}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "sign-in-email-error" : undefined}
        />
        {errors.email ? (
          <p id="sign-in-email-error" className="text-xs text-destructive">
            {errors.email}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="password">Password</Label>
          <Link
            href="/forgot-password"
            className="text-xs font-medium text-foreground underline-offset-4 hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <PasswordInput
          id="password"
          name="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          className="h-10"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setErrors((current) => ({ ...current, password: undefined }));
          }}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "sign-in-password-error" : undefined}
        />
        {errors.password ? (
          <p id="sign-in-password-error" className="text-xs text-destructive">
            {errors.password}
          </p>
        ) : null}
      </div>

      <RememberMe
        checked={rememberMe}
        onCheckedChange={setRememberMe}
        disabled={isSubmitting}
      />

      <Button
        type="submit"
        size="lg"
        className="h-11 w-full text-sm font-semibold"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Signing in..." : "Sign in"}
      </Button>

      <div className="relative text-center">
        <span className="absolute inset-x-0 top-1/2 -z-10 border-t" aria-hidden="true" />
        <span className="relative bg-card px-2 text-xs uppercase tracking-wide text-muted-foreground">
          or
        </span>
      </div>


      <p className="text-center text-sm text-muted-foreground">
        New to ForCareBook?{" "}
        <Link
          href="/register"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
