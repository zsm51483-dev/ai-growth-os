import { cn } from "@/lib/utils";

interface ProgressProps {
  value: number;
  max?: number;
  className?: string;
  barClassName?: string;
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
  color?: string;
}

export function Progress({
  value,
  max = 100,
  className,
  barClassName,
  showLabel = false,
  size = "md",
  color,
}: ProgressProps) {
  const pct = Math.min(Math.round((value / max) * 100), 100);
  const heights = { sm: "h-1.5", md: "h-2.5", lg: "h-4" };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className={cn("flex-1 rounded-full bg-gray-100 overflow-hidden", heights[size])}>
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500",
            color ? "" : "bg-gradient-to-r from-growth-400 to-growth-500",
            heights[size]
          )}
          style={{
            width: `${pct}%`,
            ...(color ? { backgroundColor: color } : {}),
          }}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-gray-500 min-w-[3ch] text-right">
          {pct}%
        </span>
      )}
    </div>
  );
}
