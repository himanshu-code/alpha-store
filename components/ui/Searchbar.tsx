"use client";

import React from "react";

export interface SearchSuggestion {
  id: string;
  label: string;
  meta?: string;
}

export interface SearchbarProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onSelect"> {
  suggestions?: SearchSuggestion[];
  onSelectSuggestion?: (suggestion: SearchSuggestion) => void;
}

export function Searchbar({
  suggestions = [],
  onSelectSuggestion,
  value,
  className = "",
  ...props
}: SearchbarProps) {
  const listboxId = React.useId();
  const hasQuery = typeof value === "string" && value.trim().length > 0;
  const showSuggestions = hasQuery && suggestions.length > 0;

  return (
    <div className="relative w-full">
      <div className="relative flex w-full items-center">
        <svg
          className={`pointer-events-none absolute left-3.5 h-4 w-4 ${
            showSuggestions ? "text-primary" : "text-on-surface-variant"
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-controls={listboxId}
          aria-expanded={showSuggestions}
          value={value}
          className={`min-h-[40px] w-full rounded-[8px] border bg-surface-container-low pl-10 pr-4 py-2 font-sans text-[14px] leading-[22px] text-on-surface placeholder:text-outline samaan-transition-state focus:border-primary focus:bg-surface focus:outline-none ${
            showSuggestions ? "border-primary bg-surface" : "border-outline-variant"
          } ${className}`}
          {...props}
        />
      </div>

      {showSuggestions && (
        <ul
          id={listboxId}
          role="listbox"
          className="mt-2 rounded-[12px] border border-outline-variant bg-surface-container-lowest p-2 shadow-[var(--shadow-hover)]"
        >
          {suggestions.map((item) => (
            <li key={item.id} role="option" aria-selected={false}>
              <button
                type="button"
                onClick={() => onSelectSuggestion?.(item)}
                className="flex min-h-[40px] w-full items-center justify-between rounded-[8px] px-3 py-2 text-left font-sans text-[14px] text-on-surface hover:bg-surface-container-low samaan-transition-state cursor-pointer"
              >
                <span>{item.label}</span>
                {item.meta && (
                  <span className="font-sans text-[12px] text-on-surface-variant tabular-nums">
                    {item.meta}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
