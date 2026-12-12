"use client";

import { ToastContainer } from "react-toastify";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { RegisterForm } from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col bg-(--color-bg-canvas)">
      <AuthHeader />

      <main className="flex flex-1 items-start justify-center px-4 pb-10 pt-2 sm:items-center sm:pb-16 sm:pt-0">
        <div className="w-full max-w-130 rounded-xl border bg-card p-5 shadow-sm sm:p-8">
          <div className="mb-6 space-y-1">
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Create your account</h1>
            <p className="text-sm text-muted-foreground">Choose your account type to get started.</p>
          </div>

          <RegisterForm />
        </div>
      </main>

      <ToastContainer position="top-center" autoClose={3000} />
    </div>
  );
}