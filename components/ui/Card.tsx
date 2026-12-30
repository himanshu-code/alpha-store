import React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
}

export function Card({
  interactive = false,
  className = "",
  children,
  ...props
}: CardProps) {
  const interactiveClasses = interactive
    ? "samaan-transition-enter hover:-translate-y-0.5 hover:border-outline hover:shadow-[var(--shadow-hover)]"
    : "";

  return (
    <div
      className={`rounded-[12px] border border-outline-variant bg-surface-container-lowest p-4 ${interactiveClasses} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardMedia({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`mb-4 flex aspect-[4/3] items-center justify-center rounded-[8px] bg-surface-container-low p-4 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={`font-sans text-[16px] font-semibold leading-6 text-on-surface ${className}`}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={`mt-1 font-sans text-[14px] leading-[22px] text-on-surface-variant ${className}`}
      {...props}
    >
      {children}
    </p>
  );
}

export function CardFooter({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`mt-4 flex items-center justify-between gap-3 border-t border-outline-variant pt-3 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
