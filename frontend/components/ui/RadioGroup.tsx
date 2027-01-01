"use client";

import React from "react";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";

export const RadioGroup = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>
>(({ className = "", ...props }, ref) => (
  <RadioGroupPrimitive.Root
    ref={ref}
    className={`flex flex-col gap-2 ${className}`}
    {...props}
  />
));
RadioGroup.displayName = "RadioGroup";

export interface RadioItemProps
  extends React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item> {
  label: React.ReactNode;
}

export const RadioItem = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Item>,
  RadioItemProps
>(({ label, className = "", id, ...props }, ref) => {
  const generatedId = React.useId();
  const itemId = id ?? generatedId;

  return (
    <label
      htmlFor={itemId}
      className="flex min-h-[40px] items-center gap-3 rounded-[8px] border border-outline-variant px-3.5 py-2 hover:bg-surface-container-low samaan-transition-state cursor-pointer"
    >
      <RadioGroupPrimitive.Item
        ref={ref}
        id={itemId}
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-outline bg-surface data-[state=checked]:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${className}`}
        {...props}
      >
        <RadioGroupPrimitive.Indicator className="flex items-center justify-center">
          <span className="h-2 w-2 rounded-full bg-primary" />
        </RadioGroupPrimitive.Indicator>
      </RadioGroupPrimitive.Item>
      <span className="font-sans text-[14px] leading-[22px] text-on-surface select-none">
        {label}
      </span>
    </label>
  );
});
RadioItem.displayName = "RadioItem";
