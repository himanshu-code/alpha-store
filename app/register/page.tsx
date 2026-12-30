"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/components/samaan/AuthLayout";
import { Button } from "@/components/ui";
import { AUTH_COPY } from "@/lib/i18n/auth-copy";
import type { StoreLang } from "@/lib/i18n/home-copy";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const router = useRouter();
  const [lang, setLang] = useState<StoreLang>("en");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const t = AUTH_COPY[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const hasMinLen = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedUser = username.trim();
    const trimmedEmail = email.trim();

    const uErr = trimmedUser.length < 3 ? t.usernameErr : null;
    const eErr = !EMAIL_REGEX.test(trimmedEmail) ? t.emailErr : null;

    setUsernameError(uErr);
    setEmailError(eErr);

    if (uErr || eErr || !hasMinLen || !hasUpper || !hasNumber) {
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: trimmedUser,
          email: trimmedEmail,
          password,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        setFormError(data.error ?? "Registration failed. Please try again.");
        return;
      }

      setSuccessMsg(t.regSuccess);
      setTimeout(() => {
        router.push("/login");
      }, 900);
    } catch {
      setFormError("Unable to reach server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      lang={lang}
      onLangChange={setLang}
      panelHeadline={t.regPanelHeadline}
      panelSub={t.regPanelSub}
      perks={[t.regPerk1, t.regPerk2]}
    >
      <header className="flex flex-col gap-1">
        <h1 className="type-headline-lg text-on-surface">{t.regHeading}</h1>
        <p className="type-body-md text-on-surface-variant">{t.regSub}</p>
      </header>

      {formError && (
        <div
          role="alert"
          className="p-4 rounded-[12px] border border-error bg-error-container text-on-error-container type-body-sm"
        >
          {formError}
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="p-4 rounded-[12px] border border-success bg-surface-container-low text-success type-label-lg"
        >
          {successMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {/* Username */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="reg-username" className="type-label-lg text-on-surface">
            {t.usernameLabel}
          </label>
          <input
            id="reg-username"
            name="username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (usernameError) setUsernameError(null);
            }}
            aria-invalid={Boolean(usernameError)}
            placeholder={t.usernamePlaceholder}
            className={`min-h-[48px] px-4 rounded-[12px] bg-surface type-body-lg text-on-surface placeholder:text-on-surface-variant focus:outline-none ${
              usernameError
                ? "border-2 border-error"
                : "border border-outline-variant focus:border-primary"
            }`}
          />
          {usernameError && (
            <p className="type-body-sm text-error">{usernameError}</p>
          )}
        </div>

        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="reg-email" className="type-label-lg text-on-surface">
            {t.emailLabel}
          </label>
          <input
            id="reg-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailError) setEmailError(null);
            }}
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? "reg-email-error" : undefined}
            placeholder={t.emailPlaceholder}
            className={`min-h-[48px] px-4 rounded-[12px] bg-surface type-body-lg text-on-surface placeholder:text-on-surface-variant focus:outline-none ${
              emailError
                ? "border-2 border-error"
                : "border border-outline-variant focus:border-primary"
            }`}
          />
          {emailError && (
            <p id="reg-email-error" className="type-body-sm text-error">
              {emailError}
            </p>
          )}
        </div>

        {/* Password with Hints */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="reg-password" className="type-label-lg text-on-surface">
            {t.passwordLabel}
          </label>
          <div className="relative flex items-center">
            <input
              id="reg-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-describedby="pw-hints"
              placeholder={t.passwordPlaceholder}
              className="w-full min-h-[48px] pl-4 pr-12 rounded-[12px] border border-outline-variant bg-surface type-body-lg text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute right-1.5 inline-flex items-center justify-center w-10 h-10 rounded-[8px] text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface cursor-pointer"
            >
              {showPassword ? (
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>

          <ul id="pw-hints" className="pt-1 flex flex-col gap-1 type-body-sm">
            {[
              { ok: hasMinLen, label: t.hintLen },
              { ok: hasUpper, label: t.hintUpper },
              { ok: hasNumber, label: t.hintNum },
            ].map((hint) => (
              <li
                key={hint.label}
                className={`flex items-center gap-1.5 ${
                  hint.ok ? "text-success" : "text-on-surface-variant"
                }`}
              >
                <span aria-hidden="true">{hint.ok ? "✓" : "○"}</span>
                <span>{hint.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <Button
          type="submit"
          variant="primary"
          disabled={submitting}
          className="w-full min-h-[48px] rounded-[12px] mt-1"
        >
          {submitting ? t.creatingBtn : t.createBtn}
        </Button>
      </form>

      <Button asChild variant="secondary" className="w-full min-h-[48px] rounded-[12px]">
        <Link href="/">{t.continueGuest}</Link>
      </Button>

      <p className="text-center type-body-md text-on-surface-variant">
        {t.hasAccount}{" "}
        <Link
          href="/login"
          className="type-label-lg text-primary underline underline-offset-4 hover:opacity-85"
        >
          {t.loginLink}
        </Link>
      </p>
    </AuthLayout>
  );
}
