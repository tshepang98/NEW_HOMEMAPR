import { cn } from "@/shared/utils/cn";

interface CardProps {
  children:   React.ReactNode;
  className?: string;
  padding?:   "none" | "sm" | "md" | "lg";
  hover?:     boolean;
  onClick?:   () => void;
}

const paddings = { none: "", sm: "p-4", md: "p-5", lg: "p-6" };

export default function Card({ children, className, padding = "md", hover = false, onClick }: CardProps) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      onClick={onClick}
      className={cn(
        "bg-white rounded-xl border border-gray-200 shadow-sm",
        paddings[padding],
        hover && "transition-shadow hover:shadow-md hover:border-gray-300 cursor-pointer",
        onClick && "w-full text-left",
        className
      )}
    >
      {children}
    </Tag>
  );
}

export function CardHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex items-center justify-between mb-4", className)}>{children}</div>;
}

export function CardTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return <h3 className={cn("text-sm font-semibold text-gray-900", className)}>{children}</h3>;
}