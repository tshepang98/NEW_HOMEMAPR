import { cn } from "@/shared/utils/cn";

interface PageWrapperProps {
  children:   React.ReactNode;
  className?: string;
  narrow?:    boolean;
}

export default function PageWrapper({ children, className, narrow }: PageWrapperProps) {
  return (
    <main className={cn(
      "mx-auto w-full px-4 sm:px-6 py-6",
      narrow ? "max-w-3xl" : "max-w-7xl",
      className
    )}>
      {children}
    </main>
  );
}