"use client";

import React from "react";
import * as ToastPrimitive from "@radix-ui/react-toast";

export const ToastProvider = ToastPrimitive.Provider;

export const ToastViewport = React.forwardRef<
  React.ElementRef<typeof ToastPrimitive.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Viewport>
>(({ className = "", ...props }, ref) => (
  <ToastPrimitive.Viewport
    ref={ref}
    className={`fixed bottom-6 right-6 z-50 flex max-w-md flex-col gap-2 outline-none ${className}`}
    {...props}
  />
));
ToastViewport.displayName = "ToastViewport";

export const Toast = React.forwardRef<
  React.ElementRef<typeof ToastPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Root>
>(({ className = "", ...props }, ref) => (
  <ToastPrimitive.Root
    ref={ref}
    className={`flex w-full items-center gap-3 rounded-[12px] border border-outline-variant bg-inverse-surface px-4 py-3 text-inverse-on-surface shadow-[var(--shadow-hover)] samaan-transition-enter ${className}`}
    {...props}
  />
));
Toast.displayName = "Toast";

export const ToastTitle = React.forwardRef<
  React.ElementRef<typeof ToastPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Title>
>(({ className = "", ...props }, ref) => (
  <ToastPrimitive.Title
    ref={ref}
    className={`flex-1 font-sans text-[14px] font-semibold leading-5 ${className}`}
    {...props}
  />
));
ToastTitle.displayName = "ToastTitle";

export const ToastAction = React.forwardRef<
  React.ElementRef<typeof ToastPrimitive.Action>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Action>
>(({ className = "", ...props }, ref) => (
  <ToastPrimitive.Action
    ref={ref}
    className={`font-sans text-[12px] font-semibold text-inverse-primary hover:underline cursor-pointer ${className}`}
    {...props}
  />
));
ToastAction.displayName = "ToastAction";
