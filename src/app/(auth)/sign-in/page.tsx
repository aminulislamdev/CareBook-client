"use client";

import { ToastContainer } from "react-toastify";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { SignInForm } from "@/components/auth/sign-in/SignInForm";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg-canvas)]">
      <AuthHeader prompt="" actionLabel="Back to home" actionHref="/" />

      <main className="flex flex-1 items-start justify-center px-4 pb-10 pt-2 sm:items-center sm:pb-16 sm:pt-0">
        <div className="w-full max-w-[520px] rounded-xl border bg-card p-5 shadow-sm sm:p-8">
          <div className="mb-6 space-y-1">
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Sign in to ForCareBook</h1>
            <p className="text-sm text-muted-foreground">
              Access your appointments, schedule, or clinic dashboard.
            </p>
          </div>

          <SignInForm />
        </div>
      </main>

      <footer className="px-4 pb-6 text-center text-xs text-muted-foreground">
        Protected by Better Auth · ForCareBook Bangladesh
      </footer>

      <ToastContainer position="top-center" autoClose={3000} />
    </div>
  );
}
