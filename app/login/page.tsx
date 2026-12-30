"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/components/samaan/AuthLayout";
import { Button } from "@/components/ui";
import { AUTH_COPY } from "@/lib/i18n/auth-copy";
import type { StoreLang } from "@/lib/i18n/home-copy";

export default function LoginPage() {
  const router = useRouter();
  const [lang, setLang] = useState<StoreLang>("en");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const t = AUTH_COPY[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const trimmedUser = username.trim();
    const uErr = trimmedUser.length < 3 ? t.usernameErr : null;
    const pErr = password.length === 0 ? t.passwordErr : null;

    setUsernameError(uErr);
    setPasswordError(pErr);
    if (uErr || pErr) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: trimmedUser, password }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        setAuthError(data.error ?? t.wrongCredsBody);
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setAuthError(t.wrongCredsBody);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      lang={lang}
      onLangChange={setLang}
      panelHeadline={t.loginPanelHeadline}
      panelSub={t.loginPanelSub}
      perks={[t.loginPerk1, t.loginPerk2, t.loginPerk3]}
    >
      <header className="flex flex-col gap-1">
        <h1 className="type-headline-lg text-on-surface">{t.loginHeading}</h1>
        <p className="type-body-md text-on-surface-variant">{t.loginSub}</p>
      </header>

      {authError && (
        <div
          role="alert"
          className="p-4 rounded-[12px] border border-error bg-error-container text-on-error-container flex items-start gap-2.5"
        >
          <span className="type-title-md shrink-0" aria-hidden="true">!</span>
          <div className="flex flex-col gap-0.5">
            <p className="type-title-md">{t.wrongCredsTitle}</p>
            <p className="type-body-sm">{authError}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {/* Username */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="login-username" className="type-label-lg text-on-surface">
            {t.usernameLabel}
          </label>
          <input
            id="login-username"
            name="username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (usernameError) setUsernameError(null);
            }}
            aria-invalid={Boolean(usernameError)}
            aria-describedby={usernameError ? "login-username-error" : undefined}
            placeholder={t.usernamePlaceholder}
            className={`min-h-[48px] px-4 rounded-[12px] bg-surface type-body-lg text-on-surface placeholder:text-on-surface-variant focus:outline-none ${
              usernameError
                ? "border-2 border-error"
                : "border border-outline-variant focus:border-primary"
            }`}
          />
          {usernameError && (
            <p id="login-username-error" className="type-body-sm text-error">
              {usernameError}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="login-password" className="type-label-lg text-on-surface">
            {t.passwordLabel}
          </label>
          <div className="relative flex items-center">
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (passwordError) setPasswordError(null);
              }}
              aria-invalid={Boolean(passwordError)}
              aria-describedby={passwordError ? "login-password-error" : undefined}
              placeholder={t.passwordPlaceholder}
              className={`w-full min-h-[48px] pl-4 pr-12 rounded-[12px] bg-surface type-body-lg text-on-surface placeholder:text-on-surface-variant focus:outline-none ${
                passwordError
                  ? "border-2 border-error"
                  : "border border-outline-variant focus:border-primary"
              }`}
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
          {passwordError && (
            <p id="login-password-error" className="type-body-sm text-error">
              {passwordError}
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          disabled={submitting}
          className="w-full min-h-[48px] rounded-[12px]"
        >
          {submitting ? t.loggingInBtn : t.loginBtn}
        </Button>

        <button
          type="button"
          onClick={() => {
            setUsername("emilys");
            setPassword("emilyspass");
            setUsernameError(null);
            setPasswordError(null);
            setAuthError(null);
          }}
          className="text-center type-body-sm text-on-surface-variant hover:text-primary underline underline-offset-4 cursor-pointer"
        >
          {lang === "en"
            ? "Use DummyJSON demo credentials (emilys / emilyspass)"
            : "DummyJSON डेमो खाता भरें (emilys / emilyspass)"}
        </button>
      </form>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-outline-variant" />
        <span className="px-2 type-label-sm text-on-surface-variant">{t.or}</span>
        <div className="flex-grow border-t border-outline-variant" />
      </div>

      <Button asChild variant="secondary" className="w-full min-h-[48px] rounded-[12px]">
        <Link href="/">{t.continueGuest}</Link>
      </Button>

      <p className="text-center type-body-md text-on-surface-variant">
        {t.noAccount}{" "}
        <Link
          href="/register"
          className="type-label-lg text-primary underline underline-offset-4 hover:opacity-85"
        >
          {t.createAccountLink}
        </Link>
      </p>
    </AuthLayout>
  );
}
