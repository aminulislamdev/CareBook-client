"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { AccountTypeSelector } from "@/components/auth/AccountTypeSelector";
import { VerificationNotice } from "@/components/auth/VerificationNotice";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ACCOUNT_TYPES,
  INITIAL_REGISTER_VALUES,
  PASSWORD_MIN_LENGTH
} from "@/constants/auth";
import { authClient } from "@/lib/auth/auth-client";
import type { AccountType, RegisterFormErrors, RegisterFormValues } from "@/types/auth";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BD_MOBILE_PATTERN = /^(?:\+880|0)1[3-9]\d{8}$/;

function normalizeMobile(value: string): string {
  return value.replace(/[\s-]/g, "");
}

/** Native validation - no Zod or Yup. */
export function validateRegisterForm(values: RegisterFormValues): RegisterFormErrors {
  const errors: RegisterFormErrors = {};

  if (values.fullName.trim().length < 2) {
    errors.fullName = "Enter your full name.";
  }

  if (!BD_MOBILE_PATTERN.test(normalizeMobile(values.mobile))) {
    errors.mobile = "Enter a valid Bangladesh mobile number.";
  }

  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (values.password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `Use at least ${PASSWORD_MIN_LENGTH} characters.`;
  }

  return errors;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <p id={id} className="text-xs text-destructive">
      {message}
    </p>
  );
}

export function RegisterForm() {
  const [values, setValues] = useState<RegisterFormValues>(INITIAL_REGISTER_VALUES);
  const [errors, setErrors] = useState<RegisterFormErrors>({});
  const [accountType, setAccountType] = useState<AccountType>("patient");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  function updateField(field: keyof RegisterFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const nextErrors = validateRegisterForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await authClient.signUp.email({
        email: values.email.trim(),
        password: values.password,
        name: values.fullName.trim(),
        phone: normalizeMobile(values.mobile),
        accountType
      } as Parameters<typeof authClient.signUp.email>[0]);

      if (error) {
        const message = error.message || "Could not create your account.";
        if (/already exists/i.test(message)) {
          setErrors((current) => ({
            ...current,
            email: "An account with this email already exists."
          }));
        }
        toast.error(message);
        return;
      }

      toast.success("Account created successfully.");
      const returnTo = new URLSearchParams(window.location.search).get("returnTo");
      router.push(
        returnTo !== null && returnTo.startsWith("/") && !returnTo.startsWith("//")
          ? returnTo
          : accountType === "patient"
            ? "/patient"
            : "/sign-in"
      );
    } catch {
      toast.error("Could not reach the authentication service. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const accountLabel =
    ACCOUNT_TYPES.find((type) => type.value === accountType)?.label ?? "Patient";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <AccountTypeSelector value={accountType} onChange={setAccountType} disabled={isSubmitting} />

      <div className="space-y-2">
        <Label htmlFor="fullName">Full name</Label>
        <Input
          id="fullName"
          name="fullName"
          placeholder="e.g. Tariqul Islam"
          autoComplete="name"
          className="h-10"
          value={values.fullName}
          onChange={(event) => updateField("fullName", event.target.value)}
          aria-invalid={Boolean(errors.fullName)}
          aria-describedby={errors.fullName ? "fullName-error" : undefined}
        />
        <FieldError id="fullName-error" message={errors.fullName} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="mobile">Mobile number (Bangladesh)</Label>
        <Input
          id="mobile"
          name="mobile"
          type="tel"
          inputMode="tel"
          placeholder="+880 17XX-XXXXXX"
          autoComplete="tel"
          className="h-10"
          value={values.mobile}
          onChange={(event) => updateField("mobile", event.target.value)}
          aria-invalid={Boolean(errors.mobile)}
          aria-describedby={errors.mobile ? "mobile-error" : "mobile-hint"}
        />
        {errors.mobile ? (
          <FieldError id="mobile-error" message={errors.mobile} />
        ) : (
          <p id="mobile-hint" className="text-xs text-muted-foreground">
            Used for appointment updates and clinic check-in.
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email address</Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          className="h-10"
          value={values.email}
          onChange={(event) => updateField("email", event.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
        />
        <FieldError id="email-error" message={errors.email} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Create password</Label>
        <PasswordInput
          id="password"
          name="password"
          placeholder={`At least ${PASSWORD_MIN_LENGTH} characters`}
          autoComplete="new-password"
          className="h-10"
          value={values.password}
          onChange={(event) => updateField("password", event.target.value)}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "password-error" : undefined}
        />
        <FieldError id="password-error" message={errors.password} />
      </div>

      <VerificationNotice />

      <Button
        type="submit"
        size="lg"
        className="h-11 w-full text-sm font-semibold"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Creating account..." : `Create ${accountLabel} Account`}
      </Button>

      <div className="relative text-center">
        <span className="absolute inset-x-0 top-1/2 -z-10 border-t" aria-hidden="true" />
        <span className="relative bg-card px-2 text-xs uppercase tracking-wide text-muted-foreground">
          or
        </span>
      </div>

    </form>
  );
}
