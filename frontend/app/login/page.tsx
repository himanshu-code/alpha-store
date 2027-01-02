"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/components/samaan/AuthLayout";
import { Button } from "@/components/ui";
import { authClient } from "@/lib/auth/client";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const trimmedEmail = email.trim();
    const eErr = !EMAIL_REGEX.test(trimmedEmail)
      ? "Please enter a valid email address."
      : null;
    const pErr = password.length === 0 ? "Password is required." : null;

    setEmailError(eErr);
    setPasswordError(pErr);
    if (eErr || pErr) return;

    setSubmitting(true);
    try {
      const { error } = await authClient.signIn.email({
        email: trimmedEmail,
        password,
      });

      if (error) {
        setAuthError(error.message ?? "Invalid email or password.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setAuthError("Unable to sign in right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      panelHeadline="Everyday essentials, delivered fast."
      panelSub="Sign in to track orders, save delivery addresses, and chat with Samaan AI."
      perks={[
        "Fast order tracking across India",
        "Saved addresses & instant checkout",
        "Personalized AI shopping assistant",
      ]}
    >
      <header className="flex flex-col gap-1">
        <h1 className="type-headline-lg text-on-surface">Welcome back</h1>
        <p className="type-body-md text-on-surface-variant">
          Sign in with your email and password to continue.
        </p>
      </header>

      {authError && (
        <div
          role="alert"
          className="p-4 rounded-[12px] border border-error bg-error-container text-on-error-container flex items-start gap-2.5"
        >
          <span className="type-body-sm font-semibold">{authError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="login-email" className="type-label-md text-on-surface">
            Email address
          </label>
          <input
            id="login-email"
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
          <label htmlFor="login-password" className="type-label-md text-on-surface">
            Password
          </label>
          <div className="relative flex items-center">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (passwordError) setPasswordError(null);
              }}
              placeholder="Enter your password"
              className={`w-full min-h-[44px] pl-4 pr-16 rounded-[12px] border bg-surface text-on-surface type-body-md focus:outline-none focus:border-primary ${
                passwordError ? "border-error" : "border-outline-variant"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 type-label-sm text-primary cursor-pointer"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {passwordError && (
            <span className="type-body-sm text-error">{passwordError}</span>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          disabled={submitting}
          className="w-full min-h-[44px] mt-2"
        >
          {submitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <p className="text-center type-body-sm text-on-surface-variant">
        New to Samaan?{" "}
        <Link href="/register" className="text-primary font-semibold hover:underline">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
