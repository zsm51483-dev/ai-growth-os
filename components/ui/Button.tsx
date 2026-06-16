import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-growth-400/30 disabled:opacity-50 disabled:pointer-events-none",
        {
          "bg-gradient-to-r from-growth-400 to-growth-500 text-white hover:from-growth-500 hover:to-growth-600 shadow-sm hover:shadow-md":
            variant === "primary",
          "bg-gray-100 text-gray-700 hover:bg-gray-200":
            variant === "secondary",
          "text-gray-500 hover:text-gray-700 hover:bg-gray-50":
            variant === "ghost",
          "border border-gray-200 text-gray-700 hover:bg-gray-50":
            variant === "outline",
        },
        {
          "text-xs px-3 py-1.5": size === "sm",
          "text-sm px-4 py-2": size === "md",
          "text-base px-5 py-2.5": size === "lg",
        },
        className
      )}
      {...props}
    />
  )
);
Button.displayName = "Button";

export { Button };
