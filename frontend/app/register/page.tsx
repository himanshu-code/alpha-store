"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/components/samaan/AuthLayout";
import { Button } from "@/components/ui";
import { authClient } from "@/lib/auth/client";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const hasMinLen = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    const nErr =
      trimmedName.length < 2 ? "Name must be at least 2 characters." : null;
    const eErr = !EMAIL_REGEX.test(trimmedEmail)
      ? "Please enter a valid email address."
      : null;

    setNameError(nErr);
    setEmailError(eErr);

    if (nErr || eErr || !hasMinLen || !hasUpper || !hasNumber) {
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await authClient.signUp.email({
        name: trimmedName,
        email: trimmedEmail,
        password,
      });

      if (error) {
        setFormError(error.message ?? "Registration failed. Please try again.");
        return;
      }

      setSuccessMsg("Account created! Redirecting...");
      setTimeout(() => {
        router.push("/");
        router.refresh();
      }, 700);
    } catch {
      setFormError("Unable to reach server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      panelHeadline="Create your Samaan account."
      panelSub="Join to get order tracking, saved addresses, and access to our AI shopping assistant."
      perks={[
        "One account for web & checkout",
        "Instant access to Samaan AI Assistant",
        "Secure session management via Neon Auth",
      ]}
    >
      <header className="flex flex-col gap-1">
        <h1 className="type-headline-lg text-on-surface">Create account</h1>
        <p className="type-body-md text-on-surface-variant">
          Enter your details below to get started.
        </p>
      </header>

      {formError && (
        <div
          role="alert"
          className="p-4 rounded-[12px] border border-error bg-error-container text-on-error-container"
        >
          <span className="type-body-sm font-semibold">{formError}</span>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="p-4 rounded-[12px] border border-success bg-success/10 text-success"
        >
          <span className="type-body-sm font-semibold">{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="reg-name" className="type-label-md text-on-surface">
            Full name
          </label>
          <input
            id="reg-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (nameError) setNameError(null);
            }}
            placeholder="Aarav Sharma"
            className={`min-h-[44px] px-4 rounded-[12px] border bg-surface text-on-surface type-body-md focus:outline-none focus:border-primary ${
              nameError ? "border-error" : "border-outline-variant"
            }`}
          />
          {nameError && (
            <span className="type-body-sm text-error">{nameError}</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="reg-email" className="type-label-md text-on-surface">
            Email address
          </label>
          <input
            id="reg-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailError) setEmailError(null);
            }}
            placeholder="you@example.com"
            className={`min-h-[44px] px-4 rounded-[12px] border bg-surface text-on-surface type-body-md focus:outline-none focus:border-primary ${
              emailError ? "border-error" : "border-outline-variant"
            }`}
          />
          {emailError && (
            <span className="type-body-sm text-error">{emailError}</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="reg-password" className="type-label-md text-on-surface">
            Password
          </label>
          <div className="relative flex items-center">
            <input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className="w-full min-h-[44px] pl-4 pr-16 rounded-[12px] border border-outline-variant bg-surface text-on-surface type-body-md focus:outline-none focus:border-primary"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 type-label-sm text-primary cursor-pointer"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <ul className="flex flex-col gap-1 pt-1 type-body-sm">
            <li className={hasMinLen ? "text-success" : "text-on-surface-variant"}>
              {hasMinLen ? "✓" : "•"} At least 8 characters
            </li>
            <li className={hasUpper ? "text-success" : "text-on-surface-variant"}>
              {hasUpper ? "✓" : "•"} At least one uppercase letter
            </li>
            <li className={hasNumber ? "text-success" : "text-on-surface-variant"}>
              {hasNumber ? "✓" : "•"} At least one number
            </li>
          </ul>
        </div>

        <Button
          type="submit"
          variant="primary"
          disabled={submitting}
          className="w-full min-h-[44px] mt-2"
        >
          {submitting ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <p className="text-center type-body-sm text-on-surface-variant">
        Already have an account?{" "}
        <Link href="/login" className="text-primary font-semibold hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
