"use client";

import { forwardRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/shared/utils/cn";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?:    string;
  error?:    string;
  hint?:     string;
  leftIcon?: React.ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, className, type, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === "password";
    const inputType  = isPassword ? (showPassword ? "text" : "password") : type;

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label className="text-sm font-medium text-gray-700">
            {label}
            {props.required && <span className="text-red-500 ml-0.5">*</span>}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="absolute left-3 text-gray-400 pointer-events-none">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            type={inputType}
            className={cn(
              "w-full rounded-[10px] border bg-white px-3.5 py-2.5 text-sm text-gray-900",
              "placeholder:text-gray-400",
              "border-gray-200 shadow-sm",
              "focus:outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10",
              "disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400",
              error && "border-red-400 focus:border-red-500 focus:ring-red-500/10",
              leftIcon && "pl-9",
              isPassword && "pr-10",
              className
            )}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 text-gray-400 hover:text-gray-600"
              tabIndex={-1}
            >
              {showPassword
                ? <EyeOff size={16} strokeWidth={1.75} />
                : <Eye    size={16} strokeWidth={1.75} />}
            </button>
          )}
        </div>
        {error  && <p className="text-xs text-red-500">{error}</p>}
        {hint && !error && <p className="text-xs text-gray-400">{hint}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;