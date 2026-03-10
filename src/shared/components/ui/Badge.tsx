import { cn } from "@/shared/utils/cn";

type BadgeVariant = "default" | "success" | "warning" | "error" | "info" | "outline";

interface BadgeProps {
  children:   React.ReactNode;
  variant?:   BadgeVariant;
  className?: string;
  dot?:       boolean;
}

const variants: Record<BadgeVariant, string> = {
  default: "bg-gray-100 text-gray-700",
  success: "bg-green-50  text-green-700 border border-green-200",
  warning: "bg-amber-50  text-amber-700 border border-amber-200",
  error:   "bg-red-50    text-red-700   border border-red-200",
  info:    "bg-blue-50   text-blue-700  border border-blue-200",
  outline: "bg-transparent text-gray-600 border border-gray-300",
};

const dotColors: Record<BadgeVariant, string> = {
  default: "bg-gray-400",
  success: "bg-green-500",
  warning: "bg-amber-500",
  error:   "bg-red-500",
  info:    "bg-blue-500",
  outline: "bg-gray-400",
};

export default function Badge({ children, variant = "default", className, dot }: BadgeProps) {
  return (
    <span className={cn(
      "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium",
      variants[variant],
      className
    )}>
      {dot && <span className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", dotColors[variant])} />}
      {children}
    </span>
  );
}