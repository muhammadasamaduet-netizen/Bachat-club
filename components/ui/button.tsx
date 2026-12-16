import * as React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const base =
      "inline-flex items-center justify-center gap-2 font-semibold transition-colors rounded-[11px] disabled:opacity-50 disabled:pointer-events-none min-h-[44px] cursor-pointer";
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-[#087F5B] text-white hover:bg-[#064E3B] active:bg-[#053b2c]",
      secondary:
        "bg-[#E8F5EF] text-[#064E3B] hover:bg-[#d5ece2] active:bg-[#c2e2d4]",
      outline:
        "border border-[#d0d7d3] bg-white text-[#17211D] hover:bg-[#FAFAF7]",
      ghost: "bg-transparent text-[#17211D] hover:bg-[#E8F5EF]/60",
      danger: "bg-[#B91C1C] text-white hover:bg-[#991B1B]",
    };
    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "px-3 py-2 text-sm min-h-[38px]",
      md: "px-4 py-2.5 text-sm",
      lg: "px-6 py-3 text-base",
    };

    return (
      <button
        ref={ref}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
