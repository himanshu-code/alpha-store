"use client";

import React from "react";
import { Slot } from "@radix-ui/react-slot";

export type ButtonVariant = "primary" | "secondary" | "icon";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  asChild?: boolean;
}

const BASE_CLASSES =
  "inline-flex min-h-[40px] items-center justify-center gap-2 rounded-[8px] font-sans text-[14px] font-semibold leading-5 tracking-[0.1px] samaan-transition-state focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed cursor-pointer";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-primary px-5 py-2 text-on-primary hover:opacity-95 disabled:bg-surface-container-highest disabled:text-outline",
  secondary:
    "border border-outline-variant bg-surface px-5 py-2 text-on-surface hover:border-outline hover:bg-surface-container-low disabled:bg-surface-container-low disabled:text-outline",
  icon:
    "min-w-[40px] border border-outline-variant bg-surface p-2 text-on-surface hover:border-outline hover:bg-surface-container-low disabled:text-outline",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", asChild = false, className = "", ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${className}`}
        {...props}
      />
    );
  },
);

Button.displayName = "Button";
