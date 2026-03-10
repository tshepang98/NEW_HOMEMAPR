"use client";

import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/shared/utils/cn";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:   "primary" | "secondary" | "ghost" | "danger";
  size?:      "sm" | "md" | "lg";
  loading?:   boolean;
  fullWidth?: boolean;
  leftIcon?:  React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading = false, fullWidth = false,
     leftIcon, rightIcon, children, className, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-medium rounded-[10px] select-none",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
          "disabled:cursor-not-allowed disabled:opacity-50",
          "transition-colors duration-150",
          variant === "primary"   && "bg-gray-900 text-white hover:bg-gray-800 focus-visible:ring-gray-900",
          variant === "secondary" && "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 focus-visible:ring-gray-300",
          variant === "ghost"     && "text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-gray-300",
          variant === "danger"    && "bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500",
          size === "sm" && "h-8  px-3 text-xs",
          size === "md" && "h-10 px-4 text-sm",
          size === "lg" && "h-11 px-5 text-sm",
          fullWidth && "w-full",
          className
        )}
        {...props}
      >
        {loading ? <Loader2 size={15} className="animate-spin" /> : leftIcon}
        {children}
        {!loading && rightIcon}
      </button>
    );
  }
);

Button.displayName = "Button";
export default Button;