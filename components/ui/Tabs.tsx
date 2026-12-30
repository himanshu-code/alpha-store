"use client";

import React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";

export const Tabs = TabsPrimitive.Root;

export const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> & {
    variant?: "underline" | "pill";
  }
>(({ variant = "underline", className = "", ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={
      variant === "pill"
        ? `inline-flex flex-wrap gap-2 rounded-[12px] bg-surface-container-low p-1.5 ${className}`
        : `flex flex-wrap gap-2 border-b border-outline-variant ${className}`
    }
    {...props}
  />
));
TabsList.displayName = "TabsList";

export const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> & {
    variant?: "underline" | "pill";
  }
>(({ variant = "underline", className = "", ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={
      variant === "pill"
        ? `inline-flex min-h-[40px] items-center gap-2 rounded-[8px] px-4 py-2 font-sans text-[14px] font-semibold text-on-surface-variant samaan-transition-state hover:text-on-surface data-[state=active]:bg-surface data-[state=active]:text-primary data-[state=active]:shadow-[var(--shadow-hover)] cursor-pointer ${className}`
        : `min-h-[40px] border-b-2 border-transparent px-4 py-2 font-sans text-[14px] font-semibold text-on-surface-variant samaan-transition-state hover:text-on-surface data-[state=active]:border-primary data-[state=active]:text-primary cursor-pointer ${className}`
    }
    {...props}
  />
));
TabsTrigger.displayName = "TabsTrigger";

export const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className = "", ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={`pt-4 focus:outline-none ${className}`}
    {...props}
  />
));
TabsContent.displayName = "TabsContent";
