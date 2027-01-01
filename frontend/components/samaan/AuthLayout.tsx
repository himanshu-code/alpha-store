"use client";

import React from "react";
import Link from "next/link";
import type { StoreLang } from "@/lib/i18n/home-copy";
import { AUTH_COPY } from "@/lib/i18n/auth-copy";

export interface AuthLayoutProps {
  lang: StoreLang;
  onLangChange: (lang: StoreLang) => void;
  panelHeadline: string;
  panelSub: string;
  perks: string[];
  children: React.ReactNode;
}

export function AuthLayout({
  lang,
  onLangChange,
  panelHeadline,
  panelSub,
  perks,
  children,
}: AuthLayoutProps) {
  const t = AUTH_COPY[lang];

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-background text-on-surface">
      {/* Left Brand Panel (Desktop Split) */}
      <aside className="hidden lg:flex lg:col-span-5 bg-primary text-on-primary p-8 flex-col justify-between">
        <Link href="/" className="flex items-center gap-2 w-fit rounded-[8px]">
          <div className="w-12 h-12 rounded-[16px] bg-on-primary text-primary flex items-center justify-center">
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M3 9l1-5h16l1 5" />
              <path d="M4 9v11h16V9" />
              <path d="M9 20v-6h6v6" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="type-headline-md leading-none">{t.brandName}</span>
            <span className="type-body-sm opacity-90">{t.brandTag}</span>
          </div>
        </Link>

        <div className="flex flex-col gap-6 max-w-md">
          <h2 className="type-display-lg leading-tight">{panelHeadline}</h2>
          <p className="type-body-lg opacity-90">{panelSub}</p>

          <ul className="flex flex-col gap-4 pt-2">
            {perks.map((perk) => (
              <li key={perk} className="flex items-center gap-4">
                <span className="w-10 h-10 rounded-full bg-on-primary/15 flex items-center justify-center shrink-0">
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <span className="type-body-md">{perk}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="type-body-sm opacity-80">© 2026 Samaan Retail Pvt. Ltd.</p>
      </aside>

      {/* Right Form Panel */}
      <main className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="lg:hidden flex items-center gap-2 rounded-[8px]"
          >
            <div className="w-10 h-10 rounded-[12px] bg-primary text-on-primary flex items-center justify-center">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M3 9l1-5h16l1 5" />
                <path d="M4 9v11h16V9" />
                <path d="M9 20v-6h6v6" />
              </svg>
            </div>
            <span className="type-title-lg text-on-surface">{t.brandName}</span>
          </Link>

          <div className="ml-auto inline-flex items-center p-1 rounded-[12px] border border-outline-variant bg-surface-container-low" role="group" aria-label="Language switcher">
            <button
              type="button"
              onClick={() => onLangChange("en")}
              aria-pressed={lang === "en"}
              className={`min-h-[32px] px-2.5 rounded-[8px] type-label-md samaan-transition-state cursor-pointer ${
                lang === "en"
                  ? "bg-primary text-on-primary"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onLangChange("hi")}
              aria-pressed={lang === "hi"}
              className={`min-h-[32px] px-2.5 rounded-[8px] type-label-md samaan-transition-state cursor-pointer ${
                lang === "hi"
                  ? "bg-primary text-on-primary"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              हिं
            </button>
          </div>
        </div>

        <div className="w-full max-w-md mx-auto my-8 p-8 rounded-[24px] border border-outline-variant bg-surface-container-lowest flex flex-col gap-6">
          {children}
        </div>

        <p className="text-center type-body-sm text-on-surface-variant">
          {t.footerNote}
        </p>
      </main>
    </div>
  );
}
