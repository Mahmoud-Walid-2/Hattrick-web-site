import React from "react";

type BadgeVariant = "lime" | "surface" | "error" | "outline";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const STYLES: Record<BadgeVariant, string> = {
  lime: "bg-brand-lime text-on-brand-lime",
  surface: "bg-surface-high text-on-surface border border-outline-variant",
  error: "bg-error-container text-on-error-container",
  outline: "bg-transparent text-lime-text border border-lime-text/40",
};

export function Badge({ children, variant = "lime", className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-headline text-xs font-bold tracking-wide ${STYLES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
