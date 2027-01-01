import React from "react";

export type BadgeVariant = "numeric" | "status" | "dot";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  tone?: "primary" | "secondary" | "success" | "warning" | "error";
  children: React.ReactNode;
}

const STATUS_TONE_CLASSES: Record<NonNullable<BadgeProps["tone"]>, string> = {
  primary: "bg-primary-container text-on-primary-container",
  secondary: "bg-secondary-container text-on-secondary-container",
  success: "bg-success text-on-success",
  warning: "bg-warning text-on-warning",
  error: "bg-error-container text-on-error-container",
};

const DOT_TONE_CLASSES: Record<NonNullable<BadgeProps["tone"]>, string> = {
  primary: "bg-primary",
  secondary: "bg-secondary",
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-error",
};

export function Badge({
  variant = "status",
  tone = "primary",
  className = "",
  children,
  ...props
}: BadgeProps) {
  if (variant === "numeric") {
    return (
      <span
        className={`inline-flex min-w-[20px] h-5 items-center justify-center rounded-full bg-primary px-1.5 font-sans text-[12px] font-semibold leading-4 tracking-[0.2px] text-on-primary tabular-nums ${className}`}
        {...props}
      >
        {children}
      </span>
    );
  }

  if (variant === "dot") {
    return (
      <span
        className={`inline-flex items-center gap-2 font-sans text-[12px] font-semibold leading-4 tracking-[0.2px] text-on-surface ${className}`}
        {...props}
      >
        <span
          className={`h-2 w-2 shrink-0 rounded-full ${DOT_TONE_CLASSES[tone]}`}
          aria-hidden="true"
        />
        {children}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-sans text-[12px] font-semibold leading-4 tracking-[0.2px] ${STATUS_TONE_CLASSES[tone]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
