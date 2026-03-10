import { cn } from "@/shared/utils/cn";

interface LoadingScreenProps {
  fullScreen?: boolean;
  message?:    string;
  className?:  string;
}

export default function LoadingScreen({ fullScreen = false, message, className }: LoadingScreenProps) {
  return (
    <div className={cn(
      "flex flex-col items-center justify-center gap-3",
      fullScreen ? "fixed inset-0 bg-white z-50" : "py-16",
      className
    )}>
      <div className="w-6 h-6 border-2 border-gray-900 border-t-transparent rounded-full animate-spin" />
      {message && <p className="text-sm text-gray-500">{message}</p>}
    </div>
  );
}