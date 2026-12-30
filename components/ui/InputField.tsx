import React from "react";

export interface InputFieldProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  prefixNode?: React.ReactNode;
}

export const InputField = React.forwardRef<HTMLInputElement, InputFieldProps>(
  ({ label, hint, error, prefixNode, className = "", id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    return (
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={inputId}
          className="font-sans text-[14px] font-semibold leading-5 tracking-[0.1px] text-on-surface"
        >
          {label}
        </label>
        <div className="relative flex items-center">
          {prefixNode && (
            <span className="pointer-events-none absolute left-3.5 font-mono text-[12px] font-medium text-on-surface-variant">
              {prefixNode}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error)}
            className={`min-h-[40px] w-full rounded-[8px] border bg-surface py-2 pr-3.5 font-sans text-[14px] leading-[22px] text-on-surface placeholder:text-outline samaan-transition-state focus:outline-none ${
              prefixNode ? "pl-12" : "pl-3.5"
            } ${
              error
                ? "border-error focus:border-error"
                : "border-outline-variant focus:border-primary"
            } ${className}`}
            {...props}
          />
        </div>
        {error ? (
          <p className="font-sans text-[12px] leading-[18px] tracking-[0.1px] text-error">
            {error}
          </p>
        ) : hint ? (
          <p className="font-sans text-[12px] leading-[18px] tracking-[0.1px] text-on-surface-variant">
            {hint}
          </p>
        ) : null}
      </div>
    );
  },
);

InputField.displayName = "InputField";
