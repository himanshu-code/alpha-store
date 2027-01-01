"use client";

import React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";

export interface SwitchProps
  extends React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root> {
  label?: React.ReactNode;
  description?: React.ReactNode;
}

export const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitive.Root>,
  SwitchProps
>(({ label, description, className = "", id, ...props }, ref) => {
  const generatedId = React.useId();
  const switchId = id ?? generatedId;

  const control = (
    <SwitchPrimitive.Root
      ref={ref}
      id={switchId}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-outline-variant p-0.5 samaan-transition-state data-[state=checked]:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${className}`}
      {...props}
    >
      <SwitchPrimitive.Thumb className="inline-block h-5 w-5 translate-x-0 rounded-full bg-surface samaan-transition-state data-[state=checked]:translate-x-5 data-[state=checked]:bg-on-primary" />
    </SwitchPrimitive.Root>
  );

  if (!label && !description) {
    return control;
  }

  if (description) {
    return (
      <div className="flex items-start justify-between gap-4 rounded-[12px] border border-outline-variant bg-surface-container-lowest p-4">
        <div>
          <label
            htmlFor={switchId}
            className="font-sans text-[14px] font-semibold leading-5 text-on-surface cursor-pointer"
          >
            {label}
          </label>
          <p className="mt-1 font-sans text-[12px] leading-[18px] text-on-surface-variant">
            {description}
          </p>
        </div>
        <div className="mt-0.5">{control}</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[40px] items-center justify-between gap-4">
      <label
        htmlFor={switchId}
        className="font-sans text-[14px] font-semibold leading-5 text-on-surface cursor-pointer"
      >
        {label}
      </label>
      {control}
    </div>
  );
});

Switch.displayName = "Switch";
