"use client";

import React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";

export interface CheckboxProps
  extends React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> {
  label?: React.ReactNode;
}

export const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  CheckboxProps
>(({ label, className = "", id, ...props }, ref) => {
  const generatedId = React.useId();
  const controlId = id ?? generatedId;

  return (
    <div className="inline-flex min-h-[40px] items-center gap-3">
      <CheckboxPrimitive.Root
        ref={ref}
        id={controlId}
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border border-outline bg-surface text-on-primary samaan-transition-state data-[state=checked]:border-primary data-[state=checked]:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${className}`}
        {...props}
      >
        <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
          <svg
            className="h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      {label && (
        <label
          htmlFor={controlId}
          className="font-sans text-[14px] leading-[22px] text-on-surface cursor-pointer select-none"
        >
          {label}
        </label>
      )}
    </div>
  );
});

Checkbox.displayName = "Checkbox";

export interface CheckboxGroupProps {
  legend: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function CheckboxGroup({
  legend,
  children,
  className = "",
}: CheckboxGroupProps) {
  return (
    <fieldset className={`space-y-1 ${className}`}>
      <legend className="mb-2 font-sans text-[14px] font-semibold leading-5 tracking-[0.1px] text-on-surface">
        {legend}
      </legend>
      <div className="flex flex-col gap-1">{children}</div>
    </fieldset>
  );
}
