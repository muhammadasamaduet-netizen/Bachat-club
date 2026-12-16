import type { ReactNode } from "react";
import { cn } from "./button";

interface BadgeProps {
  children: ReactNode;
  variant?: "default" | "mint" | "accent" | "warning" | "error" | "neutral";
  className?: string;
}

export function Badge({
  children,
  variant = "default",
  className,
}: BadgeProps) {
  const styles: Record<NonNullable<BadgeProps["variant"]>, string> = {
    default: "bg-[#087F5B] text-white",
    mint: "bg-[#E8F5EF] text-[#064E3B] border border-[#cde6da]",
    accent: "bg-[#F5C451] text-[#17211D]",
    warning: "bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]",
    error: "bg-[#FEE2E2] text-[#991B1B] border border-[#FECACA]",
    neutral: "bg-[#F1F3F2] text-[#5B6660] border border-[#E4E9E6]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold",
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
